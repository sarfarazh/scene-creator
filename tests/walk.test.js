import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Vector3 } from 'three'
import { actor } from '../src/actors.js'
import { animateWalker, routeZ } from '../src/walk.js'
import { FPS, composeShot, frameSettings, walkLibrary } from '../src/shot.js'

test('Each planted foot stays fixed in world space through its half-stride',()=>{
  const walker = actor(new Group(),0,5,Math.PI,false,true)
  for (let half=0;half<20;half++) {
    let start
    for (let i=0;i<=FPS/2;i++) {
      animateWalker(walker,half/2+i/FPS)
      const foot = walker.legs[half%2].foot.getWorldPosition(new Vector3())
      start ??= foot
      assert.ok(Math.abs(foot.y)<1e-8)
      assert.ok(foot.distanceTo(start)<1e-8)
    }
  }
  assert.equal(routeZ(30),routeZ(31))
})

for (const kind of ['follow','profile']) test(kind+' tracks without a cut or lens change during a rise',()=>{
  for(const portrait of [true,false]) for(const mm of walkLibrary[kind][2]){
    const s = {...frameSettings(portrait,'walker',6),kind,mm,moving:true,rise:true}
    const camera = new PerspectiveCamera()
    let previous,offset,fov
    const poses = []
    for(let i=0;i<s.frames;i++){
      composeShot(camera,s,i)
      const {x,y,z} = camera.position
      offset ??= z-routeZ(0)
      fov ??= camera.fov
      assert.ok(Math.abs(z-routeZ(i/FPS)-offset)<1e-8)
      assert.equal(camera.fov,fov)
      if(i<=72) assert.equal(y,1.32)
      else assert.ok(y>previous.y && y-previous.y<0.1)
      if(previous) assert.equal(x,previous.x)
      previous = camera.position.clone()
      poses.push(camera.matrixWorld.clone())
    }
    for(const i of [143,73,72,71,0,92]){
      composeShot(camera,s,i)
      assert.ok(camera.matrixWorld.equals(poses[i]))
    }
  }
})
