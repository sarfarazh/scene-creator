// One stride per second. A planted foot cancels the root's forward travel.
export const speed = 1.24
export const routeZ = seconds => 5-speed*Math.min(seconds,30)

export function step(seconds,leg) {
  const phase = (Math.min(seconds,30)+leg*0.5)%1
  const u = Math.max(0,(phase-0.5)*2)
  const swing = u*u*(3-2*u)
  const z = speed*(0.25-phase+swing)
  const y = 0.105+0.12*Math.sin(Math.PI*u)**2
  const bob = -0.028*Math.cos(4*Math.PI*phase)
  // Solve two equal 43 cm links in the sagittal plane, knee forward.
  const down = 0.905+bob-y
  const bend = Math.acos(Math.min(1,Math.hypot(down,z)/0.86))
  const line = Math.atan2(z,down)
  return {z,y,bob,thigh:-line-bend,shin:-line+bend,arm:0.4*Math.cos(2*Math.PI*phase)}
}

function pivot(part,angle,origin,y,z) {
  part.rotation.x = angle
  part.position.y = y-origin*Math.cos(angle)
  part.position.z = z-origin*Math.sin(angle)
}

export function animateWalker({body,legs,arms},seconds) {
  body.position.z = routeZ(seconds)
  legs.forEach(({foot,thigh,shin},i)=>{
    const pose = step(seconds,i)
    body.position.y = pose.bob
    foot.position.y = pose.y-0.105-pose.bob
    foot.position.z = pose.z
    pivot(thigh,pose.thigh,0.905,0.905,0)
    pivot(shin,pose.shin,0.475,0.905-0.43*Math.cos(pose.thigh),-0.43*Math.sin(pose.thigh))
    pivot(arms[i],pose.arm,1.348,1.348,0)
  })
}
