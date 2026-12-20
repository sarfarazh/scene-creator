import * as T from 'three'

export const supportsFocus = id => ['rack','shoulder','wide','long','car'].includes(id)
export function focusChoices(s) {
  if (!supportsFocus(s.kind)) return []
  if (s.kind==='wide') return ['orange','teal']
  const other = s.subject==='orange' ? 'teal' : 'orange'
  return [s.street ? other : 'case',s.subject]
}

export function focusAt(camera,s,index) {
  const eye = new T.Vector3()
  const distance = id => {
    if (id==='case') eye.set(-0.025,1.01,-0.53)
    else if (id==='teal') eye.set(1.32,1.57,-0.17)
    else eye.set(-1.29,1.57,0.53)
    return -eye.applyMatrix4(camera.matrixWorldInverse).z
  }
  const [from,to] = s.focus.map(distance)
  const amount = T.MathUtils.smoothstep(index/(s.frames-1),1/3,2/3)
  return {depth:T.MathUtils.lerp(from,to,amount),span:Math.abs(from-to),amount}
}

// A single full-screen gather. Render only the shot camera through this pass.
// Scale the blur radius with the image so exports match the small preview.
// Non-blocking hardware timing for the extra full-screen draw, when supported.
function gpuMeter(gl) {
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const output = document.querySelector('#gpuTime')
  if (!ext) return draw => draw()
  let pending, samples = []
  return draw => {
    if (pending && gl.getQueryParameter(pending,gl.QUERY_RESULT_AVAILABLE)) {
      if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) {
        const ms = gl.getQueryParameter(pending,gl.QUERY_RESULT)/1e6
        samples = [...samples.slice(-29),ms]
        const mean = samples.reduce((a,b)=>a+b,0)/samples.length
        output.textContent = 'Focus blur · '+mean.toFixed(2)+' ms GPU per frame ('+samples.length+' samples)'
      }
      gl.deleteQuery(pending)
      pending = null
    }
    if (pending) return draw()
    pending = gl.createQuery()
    gl.beginQuery(ext.TIME_ELAPSED_EXT,pending)
    try { draw() } finally { gl.endQuery(ext.TIME_ELAPSED_EXT) }
  }
}

export function focusRenderer(renderer) {
  const measure = gpuMeter(renderer.getContext())
  const target = new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
  const uniforms = {
    colorMap:{value:target.texture}, depthMap:{value:target.depthTexture},
    clip:{value:new T.Vector2()}, radius:{value:new T.Vector2()},
    focus:{value:0}, spread:{value:0},
  }
  const quad = new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 coord;
      uniform sampler2D colorMap,depthMap;
      uniform vec2 clip,radius;
      uniform float focus,spread;
      void main(){
        float raw=texture2D(depthMap,coord).x;
        float depth=clip.x*clip.y/(clip.y-raw*(clip.y-clip.x));
        float blur=smoothstep(0.12,0.96,abs(depth-focus)/spread);
        vec3 color=texture2D(colorMap,coord).rgb;
        if(blur>0.01){
          vec2 dir=vec2(1.,0.);
          for(int i=0;i<24;i++){
            dir=mat2(-0.73737,0.67549,-0.67549,-0.73737)*dir;
            color+=texture2D(colorMap,coord+radius*blur*dir*sqrt((float(i)+0.5)/24.)).rgb;
          }
          color/=25.;
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  }))
  quad.frustumCulled=false
  const flat = new T.OrthographicCamera(-1,1,1,-1,0,1)
  const rect = new T.Vector4()
  return (scene,camera,s,index,preview=false)=>{
    if (!s.focus) return renderer.render(scene,camera)
    renderer.getViewport(rect)
    const {depth,span} = focusAt(camera,s,index)
    uniforms.focus.value=depth
    uniforms.spread.value=Math.max(0.34,span)
    uniforms.clip.value.set(camera.near,camera.far)
    const size = Math.max(rect.z,rect.w)*0.009
    uniforms.radius.value.set(size/rect.z,size/rect.w)
    target.setSize(rect.z,rect.w)
    renderer.setRenderTarget(target)
    try { renderer.render(scene,camera) }
    finally { renderer.setRenderTarget(null) }
    if (preview) measure(()=>renderer.render(quad,flat))
    else renderer.render(quad,flat)
  }
}
