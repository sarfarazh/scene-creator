import { focusRenderer } from './focus.js'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createScene } from './scene.js'
import { group, box, tube, lit } from './shapes.js'

import { FPS, composeShot, finder, lensFov, showSet, angleName, walkStep } from './shot.js'

// Both camera positions and the cast must fit inside the shorter viewport axis.
export function resetObserver(camera, target) {
  camera.position.set(-9,6,10)
  target.set(0,1,2.7)
  camera.lookAt(target)
}

export function fitObserver(camera, aspect) {
  camera.aspect = aspect
  camera.fov = T.MathUtils.radToDeg(2*Math.atan(Math.tan(Math.PI*48/360)/Math.min(1,aspect)))
  camera.updateProjectionMatrix()
}

// Camera body and the field of view up to the actors, visible in Director only.
function makeRig(helpers) {
  const rig = group(helpers)
  const purple = lit(0xb69aff)
  box(rig, 0x302940, 0.56,0.44,0.48,0,0,0.38,0.04)
  box(rig, purple, 0.44,0.31,0.03,0,0,0.63,0.014)
  box(rig, purple, 0.108,0.087,0.26,0,0.265,0.38)
  tube(rig, purple, [0,0,0.19],[0,0,0],0.092,0.159)
  const points = new T.BufferGeometry()
  rig.add(new T.LineSegments(points, new T.LineBasicMaterial({color:0xc7aeff})))
  return (shot, distance) => {
    rig.position.copy(shot.position)
    rig.quaternion.copy(shot.quaternion)
    const y = Math.tan(T.MathUtils.degToRad(shot.fov/2))*distance
    const x = y*shot.aspect
    const corners = [[x,y],[-x,y],[-x,-y],[x,-y]].map(([a,b])=>new T.Vector3(a,b,-distance))
    points.setFromPoints(corners.flatMap((v,i)=>[new T.Vector3(), v, v, corners[(i+1)%4]]))
    points.computeBoundingSphere()
  }
}

export function viewport(canvas, stage, onError, onMoved) {
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:false})
  const renderShot = focusRenderer(renderer)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scenes = [createScene()]
  let scene = scenes[0]
  const helpers = group(scene)
  const updateRig = makeRig(helpers)
  const path = new T.Line(new T.BufferGeometry(), new T.LineDashedMaterial({
    color:0xfce49c, dashSize:0.12, gapSize:0.07,
  }))
  helpers.add(path)
  const grid = new T.GridHelper(32,32,0xc2a4ff,0x9395a8)
  grid.material.transparent = true
  grid.material.opacity = 0.37
  grid.position.y = 0.012
  helpers.add(grid)

  const shot = new T.PerspectiveCamera(35,16/9,0.05,80)
  shot.layers.enable(1)
  const observer = new T.PerspectiveCamera(48,1,0.08,110)
  observer.layers.enable(2)
  const orbit = new OrbitControls(observer,canvas)
  orbit.minDistance = 0.3
  orbit.maxDistance = 30
  orbit.maxPolarAngle = Math.PI*0.65
  // A small stage would otherwise spin the camera half a turn in one short swipe.
  orbit.rotateSpeed = 0.5
  const frame = canvas.parentElement
  const inset = document.querySelector('#inset')
  const lines = document.querySelector('#finder')
  let director = false
  let busy = false
  let settings
  let pending
  let frameIndex = 0
  let insetDirty = true

  function reset() {
    resetObserver(observer,orbit.target)
    orbit.update()
  }

  function draw() {
    pending = undefined
    if (busy || !settings) return
    const w = stage.clientWidth, h = stage.clientHeight
    if (!w || !h) return
    const aspect = settings.width/settings.height
    const width = director ? w : Math.min(w,h*aspect)
    const height = director ? h : width/aspect
    frame.style.width = width+'px'
    frame.style.height = height+'px'
    const scale = Math.min(devicePixelRatio,2,1920/Math.max(width,height))
    const px = Math.round(width*scale), py = Math.round(height*scale)
    if (canvas.width !== px || canvas.height !== py) renderer.setSize(px,py,false)
    fitObserver(observer,w/h)
    showSet(observer,observer.position)
    if (director) {
      const view = finder(lensFov(settings.mm,settings.portrait),aspect,w,h,observer.fov)
      observer.fov = view.fov
      observer.updateProjectionMatrix()
      lines.style.width = view.width*100+'%'
      lines.style.height = view.height*100+'%'
      lines.firstElementChild.textContent = angleName(observer.position,orbit.target)+' · '+settings.mm+' mm'
    }
    if (scene.pose) {
      scene.pose(frameIndex/FPS)
      renderer.shadowMap.needsUpdate = true
    }
    if (insetDirty) {
      const distance = composeShot(shot,settings,frameIndex)
      if (director) {
        updateRig(shot,distance)
        // Render into the lower corner before drawing the set, without resizing
        // the WebGL drawing buffer for every second view.
        const ratio = Math.min(px/settings.width, py/settings.height, 0.5)
        const iw = Math.max(1,Math.floor(settings.width*ratio))
        const ih = Math.max(1,Math.floor(settings.height*ratio))
        if (inset.width !== iw || inset.height !== ih) {
          inset.width = iw
          inset.height = ih
        }
        helpers.visible = false
        renderer.setViewport(0,0,iw,ih)
        renderShot(scene,shot,settings,frameIndex)
        inset.getContext('2d').drawImage(canvas,0,py-ih,iw,ih,0,0,iw,ih)
        renderer.setViewport(0,0,px,py)
      }
      insetDirty = false
    }
    helpers.visible = director
    // Never draw the camera marker over the view from the camera's own position.
    helpers.children[0].visible = observer.position.distanceTo(shot.position)>0.7
    if (director) renderer.render(scene,observer)
    else renderShot(scene,shot,settings,frameIndex,true)
  }
  function invalidate() {
    pending ??= requestAnimationFrame(draw)
  }

  function seek(index) {
    frameIndex = index
    insetDirty = true
    invalidate()
  }

  function configure(showDirector,next,index) {
    director = showDirector
    orbit.enabled = director
    const nextScene = scenes[next.walking ? 2 : Number(next.street)] ??= createScene(true,next.walking)
    if (nextScene !== scene) {
      scene = nextScene
      scene.add(helpers)
      renderer.shadowMap.needsUpdate = true
    }
    settings = next
    canvas.setAttribute('aria-label',director ? 'Orbit around the set' : 'Shot preview')
    inset.hidden = !director
    lines.hidden = !director
    path.visible = settings.moving
    if (director && path.visible) {
      const points = Array.from({length:49},(_,i)=>{
        composeShot(shot,settings,(settings.frames-1)*i/48)
        return shot.position.clone()
      })
      path.geometry.setFromPoints(points)
      path.geometry.computeBoundingSphere()
      path.computeLineDistances()
    }
    seek(index)
  }

  // Copy WebGL pixels synchronously before yielding to a browser encoder.
  async function capture(encode) {
    busy = true
    const snapshot = settings
    const {width,height} = snapshot
    const target = document.createElement('canvas')
    target.width = width
    target.height = height
    const ctx = target.getContext('2d', {alpha:false})
    const camera = shot.clone()
    try {
      helpers.visible = false
      renderer.setSize(width,height,false)
      return await encode(target, index => {
        if (renderer.getContext().isContextLost()) throw new Error('Graphics context lost')
        if (scene.pose) {
          scene.pose(index/FPS)
          renderer.shadowMap.needsUpdate = true
        }
        composeShot(camera, snapshot, index)
        renderShot(scene,camera,snapshot,index)
        ctx.drawImage(canvas,0,0)
      })
    } finally {
      busy = false
      draw()
    }
  }

  // Stand where the current shot's camera is, ready to adjust it.
  function match() {
    const camera = shot.clone()
    const distance = composeShot(camera,settings,frameIndex)
    observer.position.copy(camera.position)
    camera.getWorldDirection(orbit.target).multiplyScalar(distance).add(camera.position)
    orbit.update()
    invalidate()
  }
  function walk(codes,metres) {
    const step = walkStep(observer,codes,metres)
    step.y = Math.max(step.y,0.1-observer.position.y)
    observer.position.add(step)
    orbit.target.add(step)
    orbit.update()
  }
  function stand({from,to}) {
    observer.position.fromArray(from)
    orbit.target.fromArray(to)
    orbit.update()
    invalidate()
  }
  orbit.addEventListener('end',() => onMoved())
  const place = () => ({from:observer.position.toArray(),to:orbit.target.toArray()})

  reset()
  orbit.addEventListener('change',() => {
    // The camera can get down low, but never under the floor.
    if (observer.position.y<0.1) {
      observer.position.y = 0.1
      observer.lookAt(orbit.target)
    }
    invalidate()
  })
  new ResizeObserver(() => seek(frameIndex)).observe(stage)
  canvas.addEventListener('webglcontextlost',()=>onError('Graphics paused. Waiting for the device to restore the view.'))
  canvas.addEventListener('webglcontextrestored',()=>{
    renderer.shadowMap.needsUpdate = true
    onError('')
    seek(frameIndex)
  })
  function thumbnails(cards) {
    const camera = shot.clone()
    helpers.visible = false
    renderer.setSize(320,180,false)
    try {
      for (const [target,config] of cards) {
        const index = ['push','crane'].includes(config.kind) ? config.frames-1 : 0
        if (scene.pose) {
          scene.pose(index/FPS)
          renderer.shadowMap.needsUpdate = true
        }
        composeShot(camera,config,index)
        renderShot(scene,camera,config,index)
        target.getContext('2d').drawImage(canvas,0,0)
      }
    } finally {
      insetDirty = true
      draw()
    }
  }
  return {configure,seek,reset,match,place,stand,walk,capture,thumbnails,toggleGrid() {
    grid.visible = !grid.visible
    invalidate()
    return grid.visible
  }}
}
