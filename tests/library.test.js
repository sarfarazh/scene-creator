import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3, Group } from 'three'
import { actor } from '../src/actors.js'
import { library, composeShot, frameSettings, available, canMove } from '../src/shot.js'

for (const portrait of [true,false]) {
  test('Lens comparison holds actor height, portrait='+portrait,()=>{
    for (const teal of [false,true]) {
      const root = new Group()
      actor(root,...(teal ? [1.32,-0.17,-1.17,true] : [-1.29,0.53,1.59]))
      root.updateMatrixWorld()
      const [a,b] = [35,85].map(mm=>{
        const camera = new PerspectiveCamera()
        composeShot(camera,{...frameSettings(portrait,teal?'teal':'orange'),mm,kind:'long'})
        let lo=Infinity,hi=-Infinity
        const point = new Vector3()
        root.traverse(mesh=>{
          if (!mesh.isMesh) return
          const attr = mesh.geometry.attributes.position
          for(let i=0;i<attr.count;i++){
            const y=point.fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld).project(camera).y
            lo=Math.min(lo,y)
            hi=Math.max(hi,y)
          }
        })
        return hi-lo
      })
      assert.ok(Math.abs(a/b-1)<0.05,[a,b].join(' vs '))
    }
  })
  test('Every setup holds or advances at fixed focal length, portrait='+portrait,()=>{
    for(const [kind,[,,lenses]] of Object.entries(library)) for(const mm of lenses){
      const subject = ({wide:'wide',above:'wide',detail:'case'})[kind] || 'teal'
      const s={...frameSettings(portrait,subject),mm,kind,moving:canMove(kind)}
      const camera = new PerspectiveCamera()
      composeShot(camera,s)
      const start = camera.position.clone(), fov = camera.fov
      composeShot(camera,s,s.frames-1)
      assert.equal(camera.fov,fov)
      assert.equal(start.distanceTo(camera.position)>0.01,s.moving,kind)
      composeShot(camera,s,0)
      assert.ok(start.equals(camera.position))
    }
  })
}
test('Street excludes the car and case',()=>{
  assert.deepEqual(Object.keys(library).filter(id=>!available(id,true)),['car','detail'])
})
