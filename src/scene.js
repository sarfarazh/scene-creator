import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function createScene() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x191a20)
  scene.fog = new THREE.FogExp2(scene.background, 0.032)

  const cube = new THREE.Mesh(
    new RoundedBoxGeometry(2, 2, 2, 4, 0.055),
    new THREE.MeshStandardMaterial({ color: 0xa68aff, roughness: 0.42 }),
  )
  cube.position.y = 1
  cube.castShadow = true
  scene.add(cube)

  const key = new THREE.DirectionalLight(0xfffaff, 3)
  key.position.set(-3, 7, 5)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.radius = 5
  scene.add(key, new THREE.HemisphereLight(0xeeeaff, 0x8882bc, 1.45))

  const grid = new THREE.GridHelper(160, 160, 0x626376, 0x383942)
  const colors = grid.geometry.getAttribute('color')
  // GridHelper emits a pair of lines per step, parallel to X and Z.
  for (const [index, hex] of [0xad5969, 0x517bad].entries()) {
    const color = new THREE.Color(hex)
    const first = (colors.count - 4) / 2 + index * 2
    colors.setXYZ(first, color.r, color.g, color.b)
    colors.setXYZ(first + 1, color.r, color.g, color.b)
  }
  scene.add(grid)

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.ShadowMaterial({ opacity: 0.45 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.001
  ground.receiveShadow = true
  scene.add(ground)
  return { scene, grid }
}
