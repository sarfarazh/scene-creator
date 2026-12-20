import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { ViewHelper } from 'three/addons/helpers/ViewHelper.js'
import { createScene } from './scene.js'

const canvas = document.querySelector('canvas')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.shadowMap.enabled = true
renderer.autoClear = false

const { scene, grid } = createScene()
const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 200)
camera.position.set(6, 5.5, 8)
const controls = new OrbitControls(camera, canvas)
controls.target.set(0, 1, 0)
controls.minDistance = 2
controls.maxDistance = 45
controls.update()
controls.saveState()

const axes = new ViewHelper(camera, canvas)
axes.center = controls.target
axes.setLabels('X', 'Y', 'Z')

let frame
let previousTime
function requestRender() {
  frame ??= requestAnimationFrame(render)
}

function render(time) {
  frame = undefined
  if (axes.animating) {
    axes.update((time - previousTime) / 1000)
    previousTime = time
    if (axes.animating) requestRender()
    else controls.update()
  }
  renderer.clear()
  renderer.render(scene, camera)
  axes.render(renderer)
}

controls.addEventListener('change', requestRender)
controls.addEventListener('start', () => { axes.animating = false })
canvas.addEventListener('click', event => {
  if (axes.handleClick(event)) {
    previousTime = performance.now()
    requestRender()
  }
})

document.querySelector('#reset').addEventListener('click', () => {
  axes.animating = false
  controls.reset()
})
document.querySelector('#grid').addEventListener('click', event => {
  grid.visible = !grid.visible
  event.currentTarget.setAttribute('aria-pressed', String(grid.visible))
  requestRender()
})

new ResizeObserver(() => {
  const { clientWidth: width, clientHeight: height } = canvas
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(width, height, false)
  camera.aspect = width / height
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(0.384 / Math.min(camera.aspect, 1)))
  camera.updateProjectionMatrix()
  requestRender()
}).observe(canvas)
