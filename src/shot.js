import { MathUtils, Vector3 } from 'three'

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
export function originalShot(camera, settings, frame = 0) {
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

export const library = {
  push: ['Move closer','Push-in',[35,50],'Move from both people to one subject.'],
  shoulder: ['Look past someone','Over the shoulder',[50,35],'Look over one shoulder at the other person.'],
  wide: ['Show both','Wide two-shot',[35,50],'Keep both people in the picture.'],
  long: ['Isolate someone','Long lens',[135,35,50,85],'Frame one person against a larger background.'],
  low: ['Look up','Worm’s eye',[24,28],'Look up from near the ground.'],
  car: ['Inside the car','Through the windshield',[35,28],'Watch someone from behind the dashboard.'],
  above: ['Look down','Top-down',[24,35],'See the layout from directly above.'],
  detail: ['Show a detail','Insert shot',[85,50],'Fill the frame with the briefcase.'],
  eyes: ['Show the eyes','Extreme close-up',[100,85],'Get close enough to see the eyes.'],
}
export const canMove = id => !['above','car'].includes(id)
export const available = (id,street) => !street || !['detail','car'].includes(id)

export function composeShot(camera,s,index=0) {
  const {kind,subject,portrait:p,moving,mm=35} = s
  camera.up.set(0,1,0)
  camera.layers.enable(1)
  camera.layers.enable(2)
  camera.layers.enable(3)
  camera.layers.enable(4)
  if (!kind || (kind==='push' && mm===35)) return originalShot(camera,s,index)
  camera.aspect = s.width/s.height
  const sensor = p ? 36 : 20.25
  camera.fov = MathUtils.radToDeg(2*Math.atan(sensor/(2*mm)))
  const t = moving ? MathUtils.smoothstep(index,0,s.frames-1) : 0
  const {x,z,side} = targets[subject] || targets.orange
  const pos = camera.position
  let aim = [x,1.32,z]
  switch (kind) {
    case 'push':
    case 'wide': {
      const f = kind==='push' ? t : 0
      const d = s.distance*mm/35
      pos.set(f*(x+side*1.1),1.38+0.13*f,MathUtils.lerp(d*(1-0.11*t),z+(side ? 2.4 : 1.6),f))
      aim = [x*f,MathUtils.lerp(0.958,side ? 1.32 : 0.99,f),z*f]
      break
    }
    case 'long': {
      const d = (p ? 2.24 : 1.24)*mm/sensor*(1-0.34*t) + 0.2
      pos.set(x+side*0.48*d,1.24,z+0.87727*d)
      aim = [x,(p ? 0.94 : 1.28)+0.16*t,z]
      break
    }
    case 'shoulder': {
      // Offset toward the open lane to clear the near shoulder on either reverse.
      const near = side===1 ? targets.teal : targets.orange
      const d = (p ? 1.55 : 1.05)*mm/50
      const offset = 0.34 + d*(p ? 0.21 : 0.34)*50/mm
      pos.set(near.x+side*d+0.26*offset,1.53,near.z-side*d*0.268+offset)
      aim = [x,1.27,z+(p ? 0.05 : 0.14)]
      // Push toward the shoulder's inner edge without turning: it stays put on screen.
      const move = new Vector3(near.x,1.38,near.z+0.2).sub(pos).multiplyScalar(0.3*t)
      pos.add(move)
      aim = [aim[0]+move.x,aim[1]+move.y,aim[2]+move.z]
      break
    }
    case 'low': {
      const d = (p ? 1.35 : 2.36)*mm/24*(1-0.29*t)
      pos.set(x+side*0.6*d,0.105,z+0.8*d)
      aim = [x,0.78,z]
      break
    }
    case 'above': {
      camera.layers.disable(1)
      camera.up.set(0,0,-1)
      const pair = subject==='wide'
      const height = pair ? 1.8+4*mm/(p ? 20.25 : 36) : 1.8+1.6*mm/20.25
      aim = pair ? [0,0,0.15] : [x,0,z]
      pos.set(aim[0],height,aim[2])
      break
    }
    case 'car':
      camera.layers.disable(2)
      pos.set(-0.54-side*0.32,1.15,-2.23+side*0.08)
      aim = [x,1.22,z]
      break
    case 'detail': {
      const d = 0.99*mm/(p ? 20.25 : 36)*(1-0.22*t)
      pos.set(x+0.15*d,0.99+0.34*d,z+0.93*d)
      aim = [x,0.99,z]
      break
    }
    case 'eyes': {
      const yaw = side===1 ? 1.69 : -1.34
      const d = 0.163*mm/(p ? 20.25 : 36)*(1-0.24*t)
      aim = [x+side*0.019+Math.sin(yaw)*0.103,1.618,z+Math.cos(yaw)*0.103+(side===1 ? 0 : 0.007)]
      pos.set(aim[0]+d*Math.sin(yaw),aim[1],aim[2]+d*Math.cos(yaw))
      break
    }
  }
  camera.lookAt(...aim)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  return Math.hypot(pos.x-aim[0],pos.y-aim[1],pos.z-aim[2])
}
