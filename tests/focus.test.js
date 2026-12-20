import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { actor } from '../src/actors.js'
import { sedan,briefcase } from '../src/car.js'
import { focusChoices,focusAt } from '../src/focus.js'
import { library,frameSettings,composeShot } from '../src/shot.js'

const set = new Group()
const orange = actor(set,-1.29,0.53,1.59)
const teal = actor(set,1.32,-0.17,-1.17,true)
sedan(set)
briefcase(set)
const roots = {orange,teal,case:set.children.at(-1)}
set.updateMatrixWorld(true)
const points = {orange:[-1.29,1.615,0.53],teal:[1.32,1.615,-0.17],case:[-0.025,1.01,-0.53]}

for (const street of [false,true]) for (const kind of ['rack','shoulder','wide','long',...(street ? [] : ['car'])]) test((street ? 'Street ' : 'Handoff ')+kind+' has two visible, distinct depths throughout the move',()=>{
  const failures=[]
  for (const portrait of [false,true]) for (const subject of ['orange','teal']) for (const mm of library[kind][2]) {
    const s = {...frameSettings(portrait,subject),mm,kind,street,moving:kind!=='car'}
    s.focus = focusChoices(s)
    const camera = new PerspectiveCamera()
    const ray = new Raycaster()
    for (const i of [0,60,119]) {
      composeShot(camera,s,i)
      const {amount,span} = focusAt(camera,s,i)
      assert.ok(span>0.2)
      if (i!==60) assert.equal(amount,Number(i===119))
      for (const id of s.focus) {
        const point = new Vector3(...points[id])
        const {x,y} = point.clone().project(camera)
        ray.layers.mask = camera.layers.mask
        ray.set(camera.position,point.sub(camera.position).normalize())
        const hit = ray.intersectObjects(street ? [orange,teal] : set.children,true)[0]?.object
        if(Math.max(Math.abs(x),Math.abs(y))>=1 || !roots[id].getObjectById(hit?.id)) {
          failures.push([portrait,subject,mm,i,id,x.toFixed(2),y.toFixed(2),hit?.parent===roots[id]?'edge':'blocked'].join('/'))
        }
      }
    }
  }
  assert.equal(failures.join(' '),'')
})

test('Rack focus reverses and scrubs without changing the camera or lens',()=>{
  const camera = new PerspectiveCamera()
  const s = {...frameSettings(true,'teal'),mm:50,kind:'shoulder',moving:true,focus:['case','teal']}
  for (const index of [0,39,60,81,119,60,0]) {
    composeShot(camera,s,index)
    const original = camera.matrixWorld.clone()
    const a = focusAt(camera,s,index)
    const b = focusAt(camera,{...s,focus:['teal','case']},index)
    assert.ok(camera.matrixWorld.equals(original))
    if (index===60) assert.ok(Math.abs(a.depth-b.depth)<0.06)
    else assert.equal(a.depth<b.depth,index<60)
  }
})
