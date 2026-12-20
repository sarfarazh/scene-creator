import { animateWalker } from './walk.js'
import * as T from 'three'
import { group, box, lit, bake } from './shapes.js'
import { actor } from './actors.js'
import { sedan, briefcase } from './car.js'

function bayMarkings(scene) {
  const label = document.createElement('canvas')
  label.width = label.height = 256
  const ctx = label.getContext('2d')
  ctx.textAlign = 'center'
  ctx.fillStyle = '#ebeff2'
  ctx.font = 'bold 138px Arial'
  ctx.fillText('B2',128,160)
  ctx.fillRect(44,186,168,9)
  const ink = new T.MeshStandardMaterial({
    map:new T.CanvasTexture(label), transparent:true, opacity:0.74, depthWrite:false,
  })
  for (const x of [-3,3]) {
    const sign = new T.Mesh(new T.PlaneGeometry(0.76,0.76),ink)
    sign.position.set(x,1.78,-2.558)
    scene.add(sign)
  }
}

function garage(scene) {
  const set = group(scene)
  const ceiling = group(scene)
  const amber = 0xf3af43
  box(set, 0x414956, 44, 0.1, 50, 0, -0.05, -10)
  for (let i=-4; i<=4; i++) {
    box(set, 0xbebdad, 0.08, 0.004, 22, i*3.5 + 1.75, 0, -9.35)
  }
  box(set, amber, 25, 0.005, 0.092, 0, 0, 1.66)
  // Cross-lane paint gives the tall frame a foreground depth cue.
  for (let x=-10;x<=10;x+=2) box(set,0xafb2ad,1.15,0.005,0.088,x,0,4.5)
  for (let x=-10;x<=10;x+=5) {
    box(set, 0x727981, 1.38,0.005,0.17,x-0.21,0,3.16)
    for (const s of [-1,1]) {
      box(set, 0x727981, 0.84,0.005,0.17,x+0.43,0,3.16+s*0.226).rotation.y = s*0.62
    }
  }
  for(const x of [-5,0,5]) {
    box(ceiling, 0x1d2630, 2.61, 0.096, 0.29, x, 3.52, 0.8)
    box(ceiling, lit(0xcbf7ff), 2.5, 0.043, 0.247, x, 3.45, 0.8)
  }
  for (let z=-3; z>=-23; z-=6) {
    box(ceiling, 0x383e4a, 35, 0.4, 0.65, 0, 3.39, z)
    for(let x=-12; x<=12; x+=6) {
      box(set, 0x646d79, 0.8, 3.6, 0.875, x+3, 1.8, z)
      box(set, 0x282f39, 0.829, 0.81, 0.905, x+3, 0.41, z)
      box(set, amber, 0.842, 0.22, 0.912, x+3, 0.928, z)
      box(set, amber, 0.842, 0.051, 0.912, x+3, 0.722, z)
      box(ceiling, 0x1d2630, 2.61, 0.096, 0.29, x, 3.154, z)
      box(ceiling, lit(0xcbf7ff), 2.5, 0.043, 0.247, x, 3.09, z)
      box(ceiling, 0x313b48, 0.222, 0.25, 6, x+1.59, 3.47, z)
      box(ceiling, 0x5b4243, 0.087, 0.087, 6, x-1.88, 3.195, z)
    }
  }
  box(ceiling, 0x333845, 36, 0.15, 40, 0, 3.64, -11)
  for(const x of [-15,15]) box(set, 0x434852,0.3,3.6,34,x,1.8,-10)
  box(set, 0x46535c, 35, 3.7, 0.3, 0,1.85,-24)
  box(set, amber, 35, 0.19, 0.3, 0,1.02,-23.94)
  bake(set, false)
  bake(ceiling, false)
  bayMarkings(scene)
  // Overhead architecture never blocks the inspection view.
  ceiling.children.forEach(object => object.layers.set(1))
}

function softShadows(scene,street,walking) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createRadialGradient(64,64,0,64,64,64)
  gradient.addColorStop(0,'#000c')
  gradient.addColorStop(0.5,'#0007')
  gradient.addColorStop(1,'#0000')
  ctx.fillStyle = gradient
  ctx.fillRect(0,0,128,128)
  const shade = new T.MeshBasicMaterial({
    transparent: true, map: new T.CanvasTexture(canvas), depthWrite: false,
  })
  function patch(x,z,w,d) {
    const mesh = new T.Mesh(new T.PlaneGeometry(w,d), shade)
    mesh.rotation.x = -Math.PI/2
    mesh.position.set(x,0.008,z)
    scene.add(mesh)
    return mesh
  }
  if (!street) patch(-0.56,-2.4,3.36,6.65).rotateZ(0.25)
  if (walking) return patch(0,0,1.15,1.45)
  patch(-1.29,0.53,1.1,0.84)
  patch(1.32,-0.17,1.08,0.81)
}

function streetSet(scene) {
  const block = group(scene)
  scene.background = new T.Color(0xb2d8ed)
  scene.fog = new T.FogExp2(0xb2d8ed,0.026)
  box(block,0x474f59,44,0.1,70,0,-0.05,0)
  for (const side of [-1,1]) {
    box(block,0xbcb7aa,4,0.22,70,side*6,0,0)
    box(block,0xe9be66,0.06,0.006,70,side*3.75,0,0)
    const facade = group(scene)
    for (let i=-5;i<=5;i++) {
      const z = i*6
      const tint = [0xba785b,0xe0be91,0x8fa6a3,0x9b6960][(i+5)%4]
      box(facade,tint,5,12,5.95,side*10.5,6,z)
      box(facade,0x294557,0.12,2.5,5,side*8,1.4,z)
      box(facade,i%2 ? 0xe4ae4a : 0x206660,1.2,0.17,5.6,side*7.5,2.84,z)
      for(let y=4;y<12;y+=3) for(const dz of [-1.45,1.45]){
        box(facade,0x354e61,0.1,1.7,1.32,side*8,y,z+dz)
        box(facade,0xeae0ca,0.4,0.11,1.6,side*8,y-0.86,z+dz)
      }
    }
    bake(facade,false)
    facade.children.forEach(mesh=>mesh.layers.set(side===-1 ? 3 : 4))
  }
  for(let i=-4;i<=4;i++) box(block,0xdcd8cd,0.46,0.006,2.7,i*0.86,0,-2.6)
  for(let z=-31;z<34;z+=4) if(Math.abs(z)>4) box(block,0xeceadd,0.09,0.006,2,0,0,z)
  bake(block,false)
}

export function createScene(street=false,walking=false) {
  const scene = new T.Scene()
  scene.background = new T.Color(0x202936)
  scene.fog = new T.FogExp2(0x263748, 0.047)
  if (street) streetSet(scene)
  else { garage(scene); sedan(scene); briefcase(scene) }
  const shadow = softShadows(scene,street,walking)
  if (walking) {
    const walker = actor(scene,0,5,Math.PI,false,true)
    const parked = group(scene,3.25,0,0)
    sedan(parked)
    for (let z=-28;z<12;z+=4) {
      box(scene,0x203547,0.16,1.05,0.16,4.4,0.62,z)
      box(scene,0xffc16c,0.17,0.13,0.17,4.4,1,z)
    }
    scene.pose = seconds => {
      animateWalker(walker,seconds)
      shadow.position.z = walker.body.position.z
    }
    scene.pose(0)
  } else {
    actor(scene, -1.29, 0.53, 1.59)
    actor(scene, 1.32, -0.17, -1.17, true)
  }

  const key = new T.DirectionalLight(0xffeddd, 2.1)
  key.position.set(-2.8, 5, 3.5)
  key.castShadow = true
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4})
  if (walking) Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10})
  key.shadow.normalBias = 0.012
  key.shadow.bias = -0.0003
  key.shadow.radius = 3
  const rim = new T.DirectionalLight(0x99dcff, 1.35)
  rim.position.set(1,2,-4)
  const overhead = new T.PointLight(0xc0e6ff, 9, 5)
  overhead.position.set(0,3.17,0.7)
  scene.add(key, rim, overhead, new T.HemisphereLight(0xe3ecff,0xb3a8bf,1.08))
  for(const x of [-5, 0, 5]) {
    const light = new T.PointLight(0x82dfff, 38, 8)
    light.position.set(x,2.9,-8)
    scene.add(light)
  }
  return scene
}
