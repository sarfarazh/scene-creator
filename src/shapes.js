import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function group(parent, x = 0, y = 0, z = 0) {
  const root = new T.Group()
  root.position.set(x, y, z)
  parent.add(root)
  return root
}

const matte = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 })
const unlit = new T.MeshBasicMaterial({ vertexColors: true })
export const lit = color => new T.MeshBasicMaterial({ color })

function mesh(parent, geometry, color, x, y, z) {
  const material = color.isMaterial ? color : new T.MeshStandardMaterial({ color })
  const part = new T.Mesh(geometry, material)
  part.position.set(x, y, z)
  parent.add(part)
  return part
}

export function box(parent, color, w, h, d, x, y, z, bevel = 0) {
  const geometry = bevel ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new T.BoxGeometry(w, h, d)
  return mesh(parent, geometry, color, x, y, z)
}

export function oval(parent, color, w, h, d, x, y, z) {
  const part = mesh(parent, new T.SphereGeometry(1, 12, 9), color, x, y, z)
  part.scale.set(w, h, d)
  return part
}

export function tube(parent, color, a, b, r1, r2 = r1, segments = 12) {
  const start = new T.Vector3(...a)
  const delta = new T.Vector3(...b).sub(start)
  const mid = start.addScaledVector(delta, 0.5)
  const part = mesh(parent, new T.CylinderGeometry(r2, r1, delta.length(), segments),
    color, mid.x, mid.y, mid.z)
  part.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize())
  return part
}

// Batch fixed parts in local space. Keep each actor, vehicle and prop independent.
export function bake(root, casts = true) {
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  const batches = new Map()
  root.traverse(part => {
    if (!part.isMesh) return
    const g = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, part.matrixWorld))
    g.deleteAttribute('uv')
    const rgb = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < rgb.length; i += 3) part.material.color.toArray(rgb, i)
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    const material = part.material.isMeshBasicMaterial ? unlit : matte
    if (!batches.has(material)) batches.set(material, [])
    batches.get(material).push(g)
  })
  root.clear()
  for (const [material, parts] of batches) {
    const part = new T.Mesh(mergeGeometries(parts), material)
    part.castShadow = casts && material === matte
    part.receiveShadow = material === matte
    root.add(part)
  }
  return root
}
