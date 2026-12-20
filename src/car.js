import { group, box, oval, tube, lit, bake } from './shapes.js'

export function sedan(parent) {
  const car = group(parent, -0.56, 0, -2.4)
  car.rotation.y = 0.25
  const paint = 0x65748a
  const dark = 0x151c27
  const glass = 0x1c3041
  const chrome = 0xb4c0cb
  const lamps = lit(0xe0f8ff)
  box(car, dark, 1.77, 0.34, 4.5, 0, 0.365, 0, 0.09)
  box(car, paint, 1.87, 0.545, 4.62, 0, 0.615, 0, 0.105)
  box(car, paint, 1.76, 0.14, 1.4, 0, 0.833, 1.54, 0.063)
  const windows = group(car)
  box(windows, glass, 1.61, 0.46, 1.68, 0, 1.076, -0.371, 0.075)
  box(car, paint, 1.59, 0.119, 1.74, 0, 1.338, -0.378, 0.059)
  box(windows, glass, 1.562, 0.048, 0.856, 0, 1.1, 0.768, 0.023).rotation.x = 0.614
  box(car, glass, 1.56, 0.048, 0.75, 0, 1.104, -1.45).rotation.x = -0.72
  for (const s of [-1, 1]) {
    tube(car, paint, [0.795*s,0.86,1.127], [0.749*s,1.328,0.426], 0.048)
    tube(car, paint, [0.789*s,0.856,-1.76], [0.747*s,1.326,-1.175], 0.086)
    box(car, paint, 0.053, 0.445, 0.085, s*0.793, 1.088, -0.42)
    box(car, chrome, 0.03, 0.029, 2.63, s*0.832, 0.872, -0.308)
    box(car, dark, 0.023, 0.038, 3.86, s*0.934, 0.47, 0)
    for (const z of [-1.04, -0.284]) box(car, chrome, 0.036, 0.037, 0.165, s*0.934, 0.757, z)
    box(car, dark, 0.24, 0.048, 0.091, s*0.9, 0.929, 0.674)
    box(car, paint, 0.229, 0.126, 0.159, s*1.013, 0.995, 0.672, 0.053)
    for (const z of [-1.44, 1.44]) {
      const wheel = (r,x1,x2,c) => tube(car,c,[s*x1,0.336,z],[s*x2,0.336,z],r,r,24)
      wheel(0.36,0.884,0.945,dark)
      wheel(0.334,0.727,0.959,0x14151a)
      wheel(0.229,0.956,0.968,chrome)
      wheel(0.205,0.968,0.971,0x343e4d)
      for(let j=0; j<6; j++) box(car, paint, 0.018, 0.409, 0.026, s*0.974, 0.336, z).rotation.x = j*Math.PI/6
      wheel(0.061,0.974,0.988,chrome)
    }
    box(car, dark, 0.435, 0.151, 0.056, s*0.639, 0.691, 2.289, 0.023)
    box(car, lamps, 0.366, 0.042, 0.018, s*0.638, 0.719, 2.32, 0.008)
    box(car, lamps, 0.208, 0.022, 0.018, s*0.709, 0.666, 2.32)
    box(car, lit(0xffab49), 0.033, 0.063, 0.018, s*0.84, 0.696, 2.32)
    box(car, dark, 0.284, 0.097, 0.034, s*0.669, 0.426, 2.296, 0.015)
    box(car, lit(0xd84332), 0.56, 0.116, 0.023, s*0.59, 0.702, -2.308)
  }
  box(car, dark, 0.817, 0.216, 0.04, 0, 0.658, 2.314, 0.018)
  for (let i=0;i<5;i++) box(car, paint, 0.784, 0.009, 0.013, 0, 0.576+i*0.04, 2.336)
  oval(car, chrome, 0.049, 0.044, 0.02, 0, 0.663, 2.347)
  box(car, dark, 0.887, 0.101, 0.036, 0, 0.415, 2.295)
  box(car, chrome, 0.44, 0.117, 0.04, 0, 0.463, 2.322, 0.011)
  car.remove(windows)
  box(car,dark,1.53,0.098,0.38,0,0.92,0.83,0.03)
  box(car,chrome,1.42,0.015,0.028,0,0.971,0.7)
  bake(car)
  car.add(bake(windows))
  windows.children.forEach(mesh=>mesh.layers.set(2))
}

export function briefcase(parent) {
  const prop = group(parent,-0.025,0.905,-0.53)
  prop.rotation.y = 0.11
  const rubber = 0x242730
  box(prop, 0xd2d4cc, 0.607,0.165,0.39,0,0.085,0,0.024)
  box(prop, rubber, 0.611,0.016,0.394,0,0.099,0,0.005)
  for (const s of [-1,1]) {
    box(prop, rubber, 0.045,0.067,0.023,s*0.206,0.093,0.204,0.005)
    box(prop, rubber, 0.023,0.035,0.082,s*0.084,0.061,0.221)
    for (const t of [-1,1]) {
      box(prop, 0x555c65, 0.046,0.167,0.049,s*0.283,0.085,t*0.175,0.011)
      box(prop, 0x939a9e,0.022,0.009,0.34,s*(0.113+t*0.055),0.169,0,0.004)
    }
  }
  box(prop, rubber, 0.18,0.037,0.034,0,0.061,0.259,0.01)
  bake(prop)
}
