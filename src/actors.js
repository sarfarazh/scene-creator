import { group, box, oval, tube, bake } from './shapes.js'

// Local +Z is forward. Hand-authored stand-ins use metres throughout.
export function actor(parent, x, z, yaw, second = false, walking = false) {
  const body = group(parent, x, 0, z)
  body.rotation.y = yaw
  const legs = [], arms = []
  const jacket = second ? 0x259594 : 0xcb5731
  const trim = second ? 0x176566 : 0x96391d
  const skin = second ? 0xbd7958 : 0xe4a67c
  const hair = 0x231f23
  const pants = second ? 0x26364b : 0x343445
  const shoe = 0x171e29

  for (const s of [-1, 1]) {
    const fx = 0.145 * s
    const fz = s * 0.082
    const knee = [s * 0.123, 0.5, fz * 0.7 + 0.033]
    const ankle = [fx, 0.105, fz]
    const hip = [s * 0.098, 0.91, 0]
    const thigh = walking ? group(body) : body
    const shin = walking ? group(body) : body
    if (walking) {
      hip.splice(0,3,s*0.115,0.905,0)
      knee.splice(0,3,s*0.115,0.475,0)
      ankle.splice(0,3,s*0.115,0.045,0)
    }
    tube(thigh, pants, hip, knee, 0.106, 0.079)
    oval(shin, pants, 0.08, 0.085, 0.081, ...knee)
    tube(shin, pants, knee, ankle, 0.081, 0.059)
    const foot = group(body, walking ? s*0.115 : fx, 0, walking ? 0 : fz)
    foot.rotation.y = 0.15 * s
    box(foot, 0x777679, 0.139, 0.034, 0.28, 0, 0.019, 0.058, 0.014)
    box(foot, shoe, 0.138, 0.087, 0.273, 0, 0.066, 0.057, 0.033)
    box(foot, shoe, 0.13, 0.09, 0.157, 0, 0.108, 0.003, 0.028)
    if (walking) legs.push({thigh:bake(thigh),shin:bake(shin),foot:bake(foot)})
  }
  oval(body, pants, 0.202, 0.128, 0.137, 0, 0.904, 0)
  const torso = group(body)
  torso.scale.z = 0.69
  tube(torso, trim, [0, 0.922, 0], [0, 0.98, 0], 0.195, 0.207)
  tube(torso, jacket, [0, 0.98, 0], [0, 1.29, 0], 0.21, 0.229)
  tube(torso, jacket, [0, 1.29, 0], [0, 1.405, 0], 0.229, 0.206)
  tube(torso, jacket, [0, 1.405, 0], [0, 1.456, 0], 0.206, 0.109)
  box(body, 0x303134, 0.012, 0.445, 0.011, 0, 1.187, 0.151).rotation.x = 0.037
  if (!second) oval(body, trim, 0.194, 0.115, 0.106, 0, 1.355, -0.115)
  tube(body, skin, [0, 1.421, 0], [0, 1.585, 0.008], 0.074, 0.065)
  tube(body, trim, [0, 1.42, 0], [0, 1.49, 0], 0.115, 0.106)
  for (const s of [-1, 1]) {
    const arm = walking ? group(body) : body
    const shoulder = [s * 0.202, 1.348, -0.008]
    const elbow = [s * 0.266, 1.08, -0.052]
    const wrist = [s * 0.264, 0.831, 0.055 + 0.034 * s]
    oval(arm, jacket, 0.091, 0.096, 0.104, ...shoulder)
    tube(arm, jacket, shoulder, elbow, 0.091, 0.074)
    if (!second) {
      box(arm, trim,0.023,0.106,0.095,s*0.314,1.237,-0.028,0.009).rotation.z = s*0.21
      box(arm,0xe89b66,0.024,0.018,0.064,s*0.306,1.265,-0.028).rotation.z = s*0.21
    }
    oval(arm, jacket, 0.075, 0.076, 0.075, ...elbow)
    tube(arm, jacket, elbow, wrist, 0.075, 0.052)
    tube(arm, trim, wrist, [wrist[0], 0.796, wrist[2]+0.013], 0.052, 0.049)
    oval(arm, skin, 0.034, 0.079, 0.05, wrist[0], 0.746, wrist[2]+0.029)
    oval(arm, skin, 0.019, 0.04, 0.021, wrist[0]-s*0.023, 0.762, wrist[2]+0.066)
    if (walking) arms.push(bake(arm))
    box(body, trim, 0.013, 0.125, 0.015, s*0.143, 1.075, 0.108).rotation.z = -s*0.25
  }
  const head = group(body, 0, 1.605, 0.019)
  head.rotation.y = second ? -0.17 : 0.1
  oval(head, skin, 0.099, 0.133, 0.112, 0, 0.018, 0)
  oval(head, skin, 0.088, 0.099, 0.091, 0, -0.029, 0.017)
  oval(head, skin, 0.017, 0.029, 0.022, 0, -0.012, 0.107)
  for (const s of [-1, 1]) {
    oval(head, skin, 0.019, 0.033, 0.021, s*0.094, 0, -0.002)
    oval(head, 0x47312c, 0.013, 0.006, 0.007, s*0.041, 0.013, 0.103)
  }
  oval(head, hair, 0.109, 0.103, 0.125, 0, 0.068, -0.014)
  oval(head, hair, 0.099, 0.106, 0.066, 0, 0.014, -0.065)
  if (second) oval(head, hair, 0.066, 0.071, 0.072, 0, 0.105, -0.115)
  else box(head, hair, 0.189, 0.093, 0.2, 0, 0.109, 0.012, 0.04).rotation.z = -0.1
  if (!walking) return bake(body)
  const parts = [...arms,...legs.flatMap(({thigh,shin,foot})=>[thigh,shin,foot])]
  body.remove(...parts)
  bake(body)
  body.add(...parts)
  return {body,legs,arms}
}
