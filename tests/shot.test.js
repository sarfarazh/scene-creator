import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Vector3 } from 'three'
import { frameSettings, composeShot, resetObserver, fitObserver } from '../src/viewport.js'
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
    for (const progress of [0, 1]) {
      composeShot(camera,settings,progress)
      cast.traverse(mesh => {
        if (!mesh.isMesh) return
        const position = mesh.geometry.attributes.position
        for (let i=0; i<position.count; i++) {
          v.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld).project(camera)
          assert.ok(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z)) <= 1)
        }
      })
    }
    assert.ok(!camera.matrixWorld.equals(start))
    composeShot(camera,settings)
    assert.ok(camera.matrixWorld.equals(start))
  })
}
