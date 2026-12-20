import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createScene } from './scene.js'
import { group, box, tube, lit } from './shapes.js'

export function frameSettings(portrait) {
  const [width, height] = portrait ? [720,1280] : [1280,720]
  const sensorHeight = 36 * height / Math.max(width,height)
  const fov = T.MathUtils.radToDeg(2 * Math.atan(sensorHeight / (2*35)))
  return {width, height, fov, distance: portrait ? 6.65 : 4.66}
}

export function composeShot(camera, {width, height, fov, distance}, progress = 0) {
  camera.aspect = width / height
  camera.fov = fov
  camera.position.set(0, 1.38, distance)
  camera.lookAt(0, 0.958, 0)
  camera.translateZ(-progress * 0.32)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}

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

export function viewport(canvas, stage, onError) {
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:false})
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = createScene()
  const helpers = group(scene)
  const updateRig = makeRig(helpers)
  const grid = new T.GridHelper(32,32,0xc2a4ff,0x9395a8)
  grid.material.transparent = true
  grid.material.opacity = 0.37
  grid.position.y = 0.012
  helpers.add(grid)

  const shot = new T.PerspectiveCamera(35,16/9,0.05,80)
  shot.layers.enable(1)
  const observer = new T.PerspectiveCamera(48,1,0.08,110)
  const orbit = new OrbitControls(observer,canvas)
  orbit.minDistance = 1.4
  orbit.maxDistance = 22
  orbit.maxPolarAngle = Math.PI*0.49
  const frame = canvas.parentElement
  const inset = document.querySelector('#inset')
  let director = false
  let busy = false
  let settings
  let pending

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
    helpers.visible = director
    renderer.render(scene,director ? observer : shot)
  }
  function invalidate() {
    pending ??= requestAnimationFrame(draw)
  }

  function configure(showDirector,portrait) {
    director = showDirector
    orbit.enabled = director
    settings = frameSettings(portrait)
    const {width,height,distance} = settings
    composeShot(shot, settings)
    updateRig(shot,distance)
    canvas.setAttribute('aria-label',director ? 'Orbit around the Handoff set' : 'Handoff camera preview')
    inset.hidden = !director
    if (director) {
      helpers.visible = false
      inset.width = width/2
      inset.height = height/2
      renderer.setSize(inset.width,inset.height,false)
      renderer.render(scene,shot)
      inset.getContext('2d').drawImage(canvas,0,0)
    }
    invalidate()
    return settings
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
      return await encode(target, (progress=0) => {
        if (renderer.getContext().isContextLost()) throw new Error('Graphics context lost')
        composeShot(camera, snapshot, progress)
        renderer.render(scene,camera)
        ctx.drawImage(canvas,0,0)
      })
    } finally {
      busy = false
      draw()
    }
  }

  reset()
  orbit.addEventListener('change',invalidate)
  new ResizeObserver(invalidate).observe(stage)
  canvas.addEventListener('webglcontextlost',()=>onError('Graphics paused. Waiting for the device to restore the view.'))
  canvas.addEventListener('webglcontextrestored',()=>{
    renderer.shadowMap.needsUpdate = true
    onError('')
    invalidate()
  })
  return {configure,reset,capture,toggleGrid() {
    grid.visible = !grid.visible
    invalidate()
    return grid.visible
  }}
}
