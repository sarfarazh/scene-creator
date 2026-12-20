import { viewport } from './viewport.js'

const $ = selector => document.querySelector(selector)
const guide = $('#guide'), output = $('#output')
const status = $('#status'), save = $('#save'), share = $('#share')
const video = $('video'), image = $('img')
let director = false
// Only the initial suggestion follows the screen. Rotation never edits the shot.
let portrait = matchMedia('(max-width: 600px) and (orientation: portrait)').matches
let view, file, url, job

function displayError(message) {
  $('#failure').textContent = message
  $('#failure').hidden = !message
  for (const control of document.querySelectorAll('header button:not(#info), footer button, main button, #check')) {
    control.disabled = Boolean(message)
  }
}

function selectView() {
  const {width,height} = view.configure(director,portrait)
  for (const [id,active] of Object.entries({director,camera:!director,wide:!portrait,tall:portrait})) {
    $('#'+id).setAttribute('aria-pressed',String(active))
  }
  $('.size').textContent = width+' × '+height
  $('.size').hidden = director
  $('#viewName').textContent = director ? 'Director' : 'Camera 01'
  $('#tools').hidden = $('#gestures').hidden = !director
}

try {
  view = viewport($('canvas'),$('#stage'),displayError)
  selectView()
} catch(error) {
  console.error(error)
  displayError('Unable to start the 3D view. Try a browser with WebGL 2 and hardware acceleration enabled.')
}

$('#camera').onclick = () => { director = false; selectView() }
$('#director').onclick = () => { director = true; selectView() }
$('#wide').onclick = () => { portrait = false; selectView() }
$('#tall').onclick = () => { portrait = true; selectView() }
$('#home').onclick = () => view.reset()
$('#toggleGrid').onclick = event => event.currentTarget.setAttribute('aria-pressed',view.toggleGrid())
$('#zoom').onclick = () => {
  const expanded = document.body.classList.toggle('expanded')
  $('#zoom use').setAttribute('href',expanded ? '#contract' : '#expand')
  $('#zoom').title = expanded ? 'Exit expanded view' : 'Expand view'
  $('#zoom').setAttribute('aria-label',$('#zoom').title)
}
document.addEventListener('keydown',event => {
  if (event.key==='Escape' && !document.querySelector('dialog[open]') &&
      document.body.classList.contains('expanded')) $('#zoom').click()
})
$('#info').onclick = () => guide.showModal()
for (const button of document.querySelectorAll('.close')) button.onclick = () => button.closest('dialog').close()

function png(canvas, draw) {
  draw()
  return new Promise((resolve,reject)=>canvas.toBlob(
    blob=>blob ? resolve(blob) : reject(new Error('PNG encoding failed')), 'image/png'))
}

async function exportMedia(test) {
  if(job) return
  guide.close()
  job = new AbortController()
  const {signal} = job
  $('#outputTitle').textContent = test ? 'Video device check' : 'Export frame'
  status.textContent = test ? 'Checking H.264 support…' : 'Preparing image…'
  $('#cancel').hidden = !test
  output.showModal()
  try {
    const encode = test ? (await import('./diagnostic.js')).testClip : png
    signal.throwIfAborted()
    const blob = await view.capture((canvas,draw)=>encode(canvas,draw,signal,(n,total)=>{
      status.textContent = 'Encoding frame '+n+' of '+total
    }))
    if(signal.aborted) return
    const kind = test ? 'MP4' : 'PNG'
    const name = 'handoff-'+(portrait?'9x16':'16x9')+(test?'-test.mp4':'.png')
    file = new File([blob],name,{type:blob.type})
    url = URL.createObjectURL(file)
    const preview = test ? video : image
    preview.src = url
    preview.hidden = false
    status.textContent = $('.size').textContent+' · '+(test?'MP4 · 2 s · 24 fps':'PNG')+' · '+Math.ceil(file.size/1024)+' KB'
    save.href = url
    save.download = name
    $('#save span').textContent = 'Save '+kind
    $('.saves').hidden = false
    share.hidden = !navigator.canShare?.({files:[file]})
  } catch(error) {
    if (!signal.aborted) {
      console.error(error)
      status.textContent = test ? 'MP4 export failed on this device. Try an updated browser with H.264 encoding. PNG export remains available.' : 'Could not create this image. Close this panel and try again.'
    }
  } finally {
    $('#cancel').hidden = true
    job = null
  }
}

$('#export').onclick = () => exportMedia(false)
$('#check').onclick = () => exportMedia(true)
$('#cancel').onclick = () => output.close()
output.onclose = () => {
  job?.abort()
  video.pause()
  video.removeAttribute('src')
  video.load()
  image.removeAttribute('src')
  video.hidden = image.hidden = $('.saves').hidden = true
  save.removeAttribute('href')
  if (url) URL.revokeObjectURL(url)
  url = file = null
}
share.onclick = async () => {
  try { await navigator.share({files:[file]}) }
  catch(error) {
    if(error.name!=='AbortError') status.textContent = 'Sharing unavailable. Use Save to download the file.'
  }
}
