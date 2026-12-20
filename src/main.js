import { viewport } from './viewport.js'
import { FPS, frameAtTime, frameSettings, retime } from './shot.js'
import { createExporter } from './export.js'

const $ = selector => document.querySelector(selector)
const motion = $('#motion'), subject = $('#subject'), duration = $('#duration')
const timeline = $('#timeline'), play = $('#play')
let director = false
let portrait = matchMedia('(max-width: 600px) and (orientation: portrait)').matches
let view, settings, animation
let frame = 0
let lastSubject = subject.value

// Include the camera term in the native picker and keep the short name for the closed control.
for (const option of motion.options) {
  option.label = option.text + ' (' + option.dataset.term + ')'
}
const subjectNames = {
  orange: 'the person in orange',
  teal: 'the person in teal',
  case: 'the briefcase',
}

function describeShot() {
  const shot = motion.selectedOptions[0]
  $('#shotName').textContent = shot.text
  $('#shotTerm').textContent = shot.dataset.term
  const { subject, seconds } = settings
  const hint = subject === 'wide'
    ? `Play runs the timer for ${seconds} ${seconds === 1 ? 'second' : 'seconds'}. The picture stays still.`
    : `Play moves the camera toward ${subjectNames[subject]}. Both people stay still.`
  const playHint = $('#playHint')
  if (playHint.textContent !== hint) playHint.textContent = hint
}

function displayError(message) {
  pause()
  $('#failure').textContent = message
  $('#failure').hidden = !message
  for (const control of document.querySelectorAll('header button:not(#info), footer button, main button, select, input')) {
    control.disabled = Boolean(message)
  }
  if (!message && settings) configure()
}

function seek(index) {
  frame = Math.max(0,Math.min(index,settings.frames-1))
  timeline.value = frame
  timeline.style.setProperty('--played',100*frame/(settings.frames-1)+'%')
  timeline.setAttribute('aria-valuetext','Frame '+(frame+1)+' of '+settings.frames)
  $('#time').textContent = (frame/FPS).toFixed(2)+'s'
  $('#count').textContent = (frame+1)+' / '+settings.frames
  $('#previous').disabled = frame === 0
  $('#next').disabled = frame === settings.frames-1
  view.seek(frame)
}

function setPlaying(playing) {
  play.title = playing ? 'Pause' : 'Play'
  play.setAttribute('aria-label', play.title)
  $('#play use').setAttribute('href',playing ? '#pauseIcon' : '#playIcon')
}

function pause() {
  cancelAnimationFrame(animation)
  animation = undefined
  setPlaying(false)
}

function togglePlayback() {
  if (animation !== undefined) return pause()
  if (frame === settings.frames-1) seek(0)
  const startFrame = frame
  const start = performance.now()
  setPlaying(true)
  function tick(now) {
    const elapsed = Math.max(0,now-start)
    const index = frameAtTime(startFrame,elapsed,settings.frames)
    if (frame !== index) seek(index)
    if (elapsed >= (settings.frames-startFrame)*1000/FPS) pause()
    else animation = requestAnimationFrame(tick)
  }
  animation = requestAnimationFrame(tick)
}

function configure() {
  const wide = motion.value === 'wide'
  subject.disabled = wide
  subject.value = wide ? 'wide' : lastSubject
  settings = frameSettings(portrait,subject.value,parseInt(duration.value,10))
  describeShot()
  timeline.max = settings.frames-1
  view.configure(director,settings,frame)
  seek(frame)
  for (const [id,active] of Object.entries({director,camera:!director,wide:!portrait,tall:portrait})) {
    $('#'+id).setAttribute('aria-pressed',String(active))
  }
  $('.size').textContent = settings.width+' × '+settings.height
  $('.size').hidden = director
  $('#viewName').textContent = director ? 'Director' : 'Handoff'
  $('#tools').hidden = !director
}

try {
  view = viewport($('#frame canvas'),$('#stage'),displayError)
  configure()
} catch(error) {
  console.error(error)
  displayError('Unable to start the 3D view. Try a browser with WebGL 2 and hardware acceleration enabled.')
}
const openExport = createExporter(view)
$('#camera').onclick = () => { director = false; configure() }
$('#director').onclick = () => { director = true; configure() }
$('#wide').onclick = () => { portrait = false; configure() }
$('#tall').onclick = () => { portrait = true; configure() }
$('#home').onclick = () => view.reset()
$('#toggleGrid').onclick = event => event.currentTarget.setAttribute('aria-pressed',view.toggleGrid())
$('#zoom').onclick = () => {
  const expanded = document.body.classList.toggle('expanded')
  $('#zoom use').setAttribute('href',expanded ? '#contract' : '#expand')
  $('#zoom').title = expanded ? 'Exit expanded view' : 'Expand view'
  $('#zoom').setAttribute('aria-label',$('#zoom').title)
}

motion.onchange = subject.onchange = event => {
  pause()
  if (event.target === subject) lastSubject = subject.value
  frame = 0
  configure()
}
duration.onchange = () => {
  pause()
  frame = retime(frame,settings.frames,parseInt(duration.value,10)*FPS)
  configure()
}
play.onclick = togglePlayback
timeline.onpointerdown = pause
timeline.oninput = () => { pause(); seek(timeline.valueAsNumber) }
$('#previous').onclick = () => { pause(); seek(frame-1) }
$('#next').onclick = () => { pause(); seek(frame+1) }
document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })
document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || play.disabled) return
  if (event.key === 'Escape' && document.body.classList.contains('expanded')) $('#zoom').click()
  if (event.target !== document.body) return
  if (event.code === 'Space') { event.preventDefault(); togglePlayback() }
  if (event.key === 'ArrowLeft') $('#previous').click()
  if (event.key === 'ArrowRight') $('#next').click()
})
$('#info').onclick = () => { pause(); $('#guide').showModal() }
$('#export').onclick = () => {
  pause()
  openExport(settings,frame,motion.selectedOptions[0].label+' · '+subject.selectedOptions[0].text)
}
for (const button of document.querySelectorAll('.close')) button.onclick = () => button.closest('dialog').close()
