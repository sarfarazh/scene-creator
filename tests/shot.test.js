import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Vector3 } from 'three'
import { resetObserver, fitObserver } from '../src/viewport.js'
import { frameSettings, composeShot, frameAtTime, retime, finder, showSet, customLenses, walkStep } from '../src/shot.js'
import { actor } from '../src/actors.js'
import { briefcase } from '../src/car.js'

const cast = new Group()
actor(cast, -1.29, 0.53, 1.59)
actor(cast, 1.32, -0.17, -1.17, true)
briefcase(cast)
cast.updateMatrixWorld()

test('Director reset includes both actors and the rig on a phone and desktop', () => {
  const observer = new PerspectiveCamera()
  resetObserver(observer, new Vector3())
  observer.updateMatrixWorld()
  for (const aspect of [0.65, 1, 1.7, 3.4]) {
    fitObserver(observer, aspect)
    for (const portrait of [true, false]) {
      const {distance} = frameSettings(portrait)
      for (const point of [[-1.29,0,0.53],[1.32,1.8,-0.17],[0.28,1.67,distance+0.65],[-0.28,1.15,distance]]) {
        const {x,y} = new Vector3(...point).project(observer)
        assert.ok(Math.max(Math.abs(x),Math.abs(y)) < 0.95)
        assert.ok(x < 0.4 || y < 0.25, 'clear of the upper right preview')
      }
    }
  }
})

for (const portrait of [false,true]) {
  const settings = frameSettings(portrait)
  const {width, height} = settings
  test(`${width} × ${height} frame uses a 35 mm lens and fits the cast and case`, () => {
    const camera = new PerspectiveCamera()
    composeShot(camera,settings)
    assert.deepEqual([width,height],portrait ? [720,1280] : [1280,720])
    const sensorHeight = 2 * Math.tan(camera.fov * Math.PI / 360) * 35
    assert.ok(Math.abs(sensorHeight - (portrait ? 36 : 20.25)) < 1e-6)
    const start = camera.matrixWorld.clone()
    const v = new Vector3()
    for (const frame of [0, settings.frames-1]) {
      composeShot(camera,settings,frame)
      cast.traverse(mesh => {
        if (!mesh.isMesh) return
        const position = mesh.geometry.attributes.position
        for (let i=0; i<position.count; i++) {
          v.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld).project(camera)
          assert.ok(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z)) <= 1)
        }
      })
    }
    assert.ok(camera.matrixWorld.equals(start))
    composeShot(camera,settings)
    assert.ok(camera.matrixWorld.equals(start))
  })
  for (const [subject,anchor] of Object.entries({
    orange:[-1.29,1.62,0.53], teal:[1.32,1.62,-0.17], case:[-0.025,0.99,-0.53],
  })) {
    test(`${width} × ${height} push-in keeps ${subject} visible and approaches at a fixed lens`, () => {
      const take = frameSettings(portrait,subject,5)
      const camera = new PerspectiveCamera()
      const target = new Vector3(...anchor)
      assert.equal(take.frames,120)
      let distance = Infinity
      for (let i=0; i<take.frames; i++) {
        composeShot(camera,take,i)
        const p = target.clone().project(camera)
        assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z)) < 1)
        assert.equal(camera.fov,settings.fov)
        assert.ok(camera.position.distanceTo(target) < distance)
        distance = camera.position.distanceTo(target)
      }
      const end = camera.matrixWorld.clone()
      composeShot(camera,take,40)
      composeShot(camera,take,119)
      assert.ok(camera.matrixWorld.equals(end))
      composeShot(camera,frameSettings(portrait,subject,10),239)
      assert.ok(camera.matrixWorld.equals(end))
    })
  }
}

test('playback skips late display frames and retiming preserves endpoints', () => {
  assert.equal(frameAtTime(0,2500,120),60)
  assert.equal(frameAtTime(60,1000,120),84)
  assert.equal(frameAtTime(60,3000,120),119)
  assert.equal(retime(119,120,24),23)
  assert.equal(retime(0,24,240),0)
})

test('A placed camera matches its frame lines and pushes straight ahead', () => {
  const view = {from:[2.5,1.6,1.2], to:[-1.29,1.3,0.53]}
  for (const portrait of [false,true]) for (const mm of customLenses) {
    const take = {...frameSettings(portrait,'view'), kind:'custom', mm, view, moving:true}
    const shot = new PerspectiveCamera()
    composeShot(shot,take)
    assert.deepEqual(shot.position.toArray(),view.from)
    for (const [width,height] of [[332,170],[1400,400]]) {
      const lines = finder(shot.fov,take.width/take.height,width,height,48)
      assert.ok(lines.width<=0.8601 && lines.height<=0.8601)
      const observer = new PerspectiveCamera(lines.fov,width/height)
      observer.position.fromArray(view.from)
      observer.lookAt(...view.to)
      observer.updateMatrixWorld()
      const inShot = new Vector3(-1,1,0).project(shot)
      const inFinder = new Vector3(-1,1,0).project(observer)
      assert.ok(Math.abs(inFinder.x/lines.width-inShot.x)<1e-6)
      assert.ok(Math.abs(inFinder.y/lines.height-inShot.y)<1e-6)
    }
    const facing = shot.quaternion.clone()
    const start = shot.position.distanceTo(new Vector3(...view.to))
    composeShot(shot,take,119)
    assert.ok(shot.quaternion.angleTo(facing)<1e-6)
    assert.ok(Math.abs(shot.position.distanceTo(new Vector3(...view.from))-0.3*start)<1e-6)
  }
})

test('The ceiling and near buildings drop away only from outside them', () => {
  const camera = new PerspectiveCamera()
  showSet(camera,{x:0,y:1.6})
  assert.deepEqual([1,3,4].map(n=>Boolean(camera.layers.mask & 1<<n)),[true,true,true])
  showSet(camera,{x:9,y:6})
  assert.deepEqual([1,3,4].map(n=>Boolean(camera.layers.mask & 1<<n)),[false,true,false])
})

test('Walking keys stay level and follow the direction the camera faces', () => {
  const camera = new PerspectiveCamera()
  camera.position.set(4,3,0)
  camera.lookAt(0,1,0)
  const near = (codes,expected) => assert.ok(walkStep(camera,codes,1).distanceTo(new Vector3(...expected))<1e-9,codes.join())
  near(['KeyW'],[-1,0,0])
  near(['KeyS'],[1,0,0])
  near(['KeyA'],[0,0,1])
  near(['KeyD'],[0,0,-1])
  near(['KeyE'],[0,1,0])
  near(['KeyW','KeyS'],[0,0,0])
  camera.position.set(0,6,0)
  camera.up.set(0,0,-1)
  camera.lookAt(0,0,0)
  near(['KeyW'],[0,0,-1])
})
