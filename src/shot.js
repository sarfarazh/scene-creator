import { MathUtils } from 'three'

export const FPS = 24

// Endpoints in metres. Keep some space ahead of each actor's gaze.
const targets = {
  orange: { x: -1.29, z: 0.53, side: 1 },
  teal: { x: 1.32, z: -0.17, side: -1 },
  case: { x: -0.025, z: -0.53, side: 0 },
}

export function frameSettings(portrait, subject = 'wide', seconds = 5) {
  const [width, height] = portrait ? [720, 1280] : [1280, 720]
  const sensorHeight = 36 * height / Math.max(width, height)
  const fov = MathUtils.radToDeg(2 * Math.atan(sensorHeight / (2 * 35)))
  return { width, height, fov, distance: portrait ? 6.65 : 4.66,
    portrait, subject, seconds, frames: seconds * FPS }
}

export function frameAtTime(startFrame, elapsedMs, frames) {
  return Math.min(frames - 1, startFrame + Math.floor(elapsedMs * FPS / 1000))
}

export function retime(frame, oldCount, newCount) {
  return Math.round(frame * (newCount - 1) / (oldCount - 1))
}

// Compute each pose from its integer index, independently of prior poses.
export function composeShot(camera, settings, frame = 0) {
  const { width, height, fov, distance, portrait, subject, frames } = settings
  camera.aspect = width / height
  camera.fov = fov
  const target = targets[subject]
  let aimX = 0, aimY = 0.958, aimZ = 0
  camera.position.set(0, 1.38, distance)
  if (target) {
    const t = MathUtils.smoothstep(frame, 0, frames - 1)
    const prop = subject === 'case'
    const standOff = prop ? (portrait ? 1.37 : 1.03) : (portrait ? 1.74 : 1.55)
    camera.position.set(
      t * (target.x + target.side * 0.82),
      MathUtils.lerp(1.38, prop ? 1.48 : 1.51, t),
      MathUtils.lerp(distance, target.z + standOff, t),
    )
    aimX = t * (target.x + target.side * (portrait ? 0.08 : 0.18))
    aimY = MathUtils.lerp(aimY, prop ? 0.99 : (portrait ? 1.16 : 1.38), t)
    aimZ = t * target.z
  }
  camera.lookAt(aimX, aimY, aimZ)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  return camera.position.distanceTo({x:aimX, y:aimY, z:aimZ})
}
