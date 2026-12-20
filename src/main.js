import { focusChoices, focusAt } from './focus.js'
import { PerspectiveCamera } from 'three'
import { viewport } from './viewport.js'
import { composeShot, walkLibrary, tracks, library, available, canMove, customLenses, walkKeys, FPS, frameAtTime, frameSettings, retime } from './shot.js'
import { createExporter } from './export.js'
import { createHistory } from './history.js'

const $ = selector => document.querySelector(selector)
const subject = $('#subject'), duration = $('#duration')
const timeline = $('#timeline'), play = $('#play')
let director = false
let portrait = matchMedia('(max-width: 600px) and (orientation: portrait)').matches
let view, settings, animation
let frame = 0
let focus = null
let kind = 'push', person = 'orange'
let angle   // the camera position the director last chose in Explore scene
const scene = $('#scene'), lens = $('#lens'), move = $('#move')
const names = {walker:'Orange jacket',orange:'Orange jacket',teal:'Teal jacket',case:'Briefcase',wide:'Both people',view:'Set by you'}
const other = id => id==='orange' ? 'teal' : 'orange'
const street = () => scene.selectedIndex!==0
const walking = () => scene.selectedIndex===2

function entry(id) {
  if (id!=='custom') return library[id] || walkLibrary[id]
  const lenses = [angle.mm,...customLenses.filter(mm=>mm!==angle.mm)]
  return ['Your angle','Camera you placed',lenses,'The position you chose in Explore scene.']
}

function roles(id) {
  if (id==='custom') return ['view']
  if (walking()) return ['walker']
  if (id==='detail') return ['case']
  if (id==='wide' || id==='above') return ['wide']
  return id==='push' && !street() ? ['orange','teal','case'] : ['orange','teal']
}

function setup(id) {
  kind = id
  focus = id==='rack' ? 'forward' : null
  const [title,term,lenses] = entry(id)
  $('#shotName').textContent = title
  $('#shotTerm').textContent = term
  $('#role').textContent = id==='shoulder' ? 'Whose shoulder?' : 'Subject'
  const ids = roles(id)
  subject.replaceChildren(...ids.map(key=>new Option(names[key],key)))
  if (ids.includes(person)) subject.value = person
  subject.disabled = ids.length===1
  lens.replaceChildren(new Option('Auto · '+lenses[0]+' mm',lenses[0]),
    ...lenses.map(mm=>new Option(mm+' mm',mm)))
  $('#moveLabel').textContent = tracks(id) ? 'Add to shot' : 'Movement'
  const choices = tracks(id) ? ['None','Rise up · Crane up',id==='follow' ? 'Move alongside' : 'Walk behind']
    : walkLibrary[id] ? [id==='crane' ? 'Rise up' : 'Walk behind'] : ['Stay still','Move closer']
  move.replaceChildren(...choices.map(label=>new Option(label)))
  move.selectedIndex = Number(id==='push')
  move.disabled = movementLocked(id)
}

function movementLocked(id) {
  return walkLibrary[id] ? !tracks(id) : !canMove(id) || id==='push'
}

function config(id,role,portrait,mm,moving) {
  const target = id==='shoulder' ? other(role) : role
  return {...frameSettings(portrait,target,parseInt(duration.value,10)),kind:id,street:street(),mm,walking:walking(),moving:Boolean(walkLibrary[id]) || moving,rise:tracks(id) && moving,view:angle}
}

function describeShot() {
  const {subject:key,moving} = settings
  const who = key==='case' ? 'the briefcase' : 'the person in '+key
  let hint = moving ? 'Play moves the camera toward '+(key==='wide' ? 'both people' : who)+'. Both people stay still.'
    : 'Play runs the timer while the picture stays still.'
  if (kind==='shoulder') hint = 'Over the '+subject.value+' jacket toward the person in '+key+'. '+(moving ? 'Play moves closer.' : 'Play holds this view.')
  if (kind==='custom') hint = moving ? 'Play moves the camera forward from where you put it.' : 'Your camera angle. Play holds this view.'
  if (walkLibrary[kind]) {
    hint = {follow:'Follow the walker from behind.',profile:'Move beside the walker.',ground:'Follow from ground level.',crane:'Rise above the walker to reveal the street.'}[kind]
    if (settings.rise) hint += ' Rise up starts at '+settings.seconds/2+' s and continues to the end.'
    else if (tracks(kind)) hint += ' Add a rise for the second half.'
  }
  if (settings.focus) {
    const [a,b] = settings.focus
    hint = (moving ? 'Move closer and shift' : 'Shift')+' focus from '+names[a]+' to '+names[b]+' during the middle third.'
  }
  if (walking() && kind==='custom') hint += ' The person keeps walking.'
  if ($('#playHint').textContent!==hint) $('#playHint').textContent = hint
}

function restart(reset=!walking()) {
  pause()
  if (reset) frame = 0
  configure()
  commit()
}

// Everything Undo can bring back.
let past
const snapshot = () => ({director,portrait,kind,person,angle,focus,scene:scene.selectedIndex,subject:subject.value,
  lens:kind==='custom' ? null : lens.selectedIndex,move:move.selectedIndex,duration:duration.value,pose:view.place()})

function commit(moved=false) {
  if (!past) return
  past.commit(snapshot(),moved,performance.now())
  $('#undo').disabled = !past.size
}

function undo() {
  commit()
  const state = past?.undo()
  if (!state) return
  pause()
  ;({director,portrait,kind,person,angle} = state)
  scene.selectedIndex = state.scene
  setup(kind)
  focus = state.focus
  subject.value = state.subject
  if (kind!=='custom') lens.selectedIndex = state.lens
  move.selectedIndex = state.move
  duration.value = state.duration
  frame = Math.min(frame,parseInt(state.duration,10)*FPS-1)
  view.stand(state.pose)
  configure()
}

function showLibrary() {
  pause()
  $('#library p').textContent = walking()
    ? 'Choose Walk behind or Move alongside, then use Add to shot to rise halfway through.'
    : 'Each shot starts with its Auto lens. For tracking and rising shots, select Walk down a street in the scene menu.'
  $('#location').textContent = scene.value+' · 36 mm sensor long edge'
  const cards = $('#cards')
  cards.replaceChildren()
  const previews = []
  for (const id of [...(angle ? ['custom'] : []),...Object.keys(walking() ? walkLibrary : library)]) {
    const [title,term,lenses,cue] = entry(id)
    const card = document.createElement('button')
    card.disabled = !available(id,street())
    card.setAttribute('aria-pressed',id===kind)
    const reason = id==='car' ? 'No car here. Switch to Handoff.' : 'No briefcase here. Switch to Handoff.'
    card.innerHTML = '<canvas width="320" height="180"></canvas><b>'+title+'</b><span>'+term+'</span><em>'+(card.disabled ? reason : cue)+'</em>'
    const role = roles(id).includes(person) ? person : roles(id)[0]
    if (!card.disabled) {
      const preview = config(id,role,false,lenses[0],id==='push')
      if (id==='rack') preview.focus = focusChoices(preview)
      previews.push([card.firstChild,preview])
    }
    else card.firstChild.remove()
    card.onclick = () => {
      $('#library').close()
      if (kind!==id) {
        const keepRise = settings.rise && tracks(id)
        setup(id)
        if (keepRise) move.selectedIndex = 1
      }
      director = false
      restart()
    }
    cards.append(card)
  }
  view.thumbnails(previews)
  $('#library').showModal()
  $('#library').scrollTop = 0
}

const panel = $('#focusPanel'), from = $('#fromFocus'), to = $('#toFocus')
$('#focus').onclick = () => {
  pause()
  const ids = focusChoices(settings)
  $('#focusControls').hidden = !ids.length
  $('#focusError').textContent = ''
  $('#focusHelp').textContent = ids.length
    ? 'Keep the first subject sharp, then shift to the second in the middle third. The camera may reframe to include both. Your lens stays fixed.'
    : 'This view needs two visible subjects at different distances. In Handoff, choose Shift attention, Show both, Look past someone, Isolate someone or Inside the car.'
  for (const select of [from,to]) select.replaceChildren(...ids.map(id=>new Option(names[id],id)))
  if (ids.length) [from.value,to.value] = settings.focus || ids
  $('#clearFocus').hidden = !focus || kind==='rack'
  panel.showModal()
}
$('#applyFocus').onclick = () => {
  if (from.value===to.value) {
    $('#focusError').textContent = 'Choose two different subjects so the focus can change.'
    return
  }
  focus = from.value===focusChoices(settings)[0] ? 'forward' : 'reverse'
  panel.close()
  restart()
}
$('#clearFocus').onclick = () => {
  focus = null
  panel.close()
  restart()
}

setup(kind)
$('#picker').onclick = showLibrary
scene.onchange = () => {
  pause()
  if (walking()!==settings.walking) {
    setup(walking() ? 'follow' : 'push')
    if (walking()) duration.value = '6 s'
    director = false
    view.reset()
    restart(true)
    return
  }
  if (!available(kind,street()) || (street() && subject.value==='case')) {
    scene.selectedIndex = 0
    $('#playHint').textContent = 'Street encounter has no car or briefcase. Choose a different shot or person first.'
    return
  }
  if (kind==='push') {
    const current = subject.value
    subject.replaceChildren(...roles(kind).map(key=>new Option(names[key],key)))
    subject.value = current
  }
  restart()
}
subject.onchange = () => {
  if (subject.value!=='case') person = subject.value
  restart()
}
move.onchange = () => {
  if (tracks(kind) && move.selectedIndex===2) {
    pause()
    move.selectedIndex = Number(settings.rise)
    $('#playHint').textContent = 'One camera cannot follow from behind and beside the walker at once. Use Shot to switch views.'
    $('#playHint').hidden = false
    return
  }
  restart()
}
lens.onchange = () => {
  if (kind==='custom') angle = {...angle,mm:Number(lens.value)}
  restart()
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

const focusCamera = new PerspectiveCamera()
function seek(index) {
  frame = Math.max(0,Math.min(index,settings.frames-1))
  timeline.value = frame
  timeline.style.setProperty('--played',100*frame/(settings.frames-1)+'%')
  timeline.setAttribute('aria-valuetext','Frame '+(frame+1)+' of '+settings.frames)
  $('#time').textContent = (frame/FPS).toFixed(2)+'s'
  $('#count').textContent = (frame+1)+' / '+settings.frames
  $('#previous').disabled = frame === 0
  $('#next').disabled = frame === settings.frames-1
  const readout = $('#focusReadout')
  readout.hidden = !director || !settings.focus
  if (!readout.hidden) {
    composeShot(focusCamera,settings,frame)
    const {depth,amount} = focusAt(focusCamera,settings,frame)
    const label = amount===0 ? names[settings.focus[0]] : amount===1 ? names[settings.focus[1]] : 'Shifting focus'
    readout.textContent = label+' · '+depth.toFixed(2)+' m'
  }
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
  describeShot()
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
  settings = config(kind,subject.value,portrait,Number(lens.value),move.selectedIndex===1)
  if (focus) {
    settings.focus = focusChoices(settings)
    if (focus==='reverse') settings.focus.reverse()
  }
  $('#focus').setAttribute('aria-pressed',String(Boolean(focus)))
  $('#focus').textContent = focus ? 'Focus ✓' : 'Focus'
  describeShot()
  timeline.max = settings.frames-1
  view.configure(director,settings,frame)
  seek(frame)
  for (const [id,active] of Object.entries({director,camera:!director,wide:!portrait,tall:portrait})) {
    $('#'+id).setAttribute('aria-pressed',String(active))
  }
  $('.size').textContent = settings.width+' × '+settings.height
  $('.size').hidden = director
  subject.disabled = subject.options.length===1
  move.disabled = movementLocked(kind)
  $('#tools').hidden = !director
  $('#placeBar').hidden = !director
  $('#playHint').hidden = director
  $('#legend').hidden = !director
  $('#undo').disabled = !past?.size
}

try {
  view = viewport($('#frame canvas'),$('#stage'),displayError,() => commit(true))
  configure()
  past = createHistory(snapshot())
} catch(error) {
  console.error(error)
  displayError('Unable to start the 3D view. Try a browser with WebGL 2 and hardware acceleration enabled.')
}
const openExport = createExporter(view)
$('#camera').onclick = () => { director = false; configure(); commit() }
$('#director').onclick = () => { director = true; configure(); commit() }
$('#wide').onclick = () => { portrait = false; configure(); commit() }
$('#tall').onclick = () => { portrait = true; configure(); commit() }
$('#home').onclick = () => { view.reset(); commit() }
$('#undo').onclick = undo
document.addEventListener('keydown', event => {
  if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.key.toLowerCase()!=='z') return
  if (document.querySelector('dialog[open]')) return
  event.preventDefault()
  undo()
})
// Held keys walk the Explore camera. Physical key positions work on any keyboard layout.
const held = new Set()
let stride
const lightKeys = () => {
  for (const key of document.querySelectorAll('#legend kbd')) key.classList.toggle('down',held.has(key.dataset.key))
}
function walk(now,last) {
  if (!director || !held.size || document.querySelector('dialog[open]')) {
    held.clear()
    lightKeys()
    stride = undefined
    commit(true)
    return
  }
  view.walk([...held],2.5*Math.min(now-last,50)/1000)
  stride = requestAnimationFrame(next => walk(next,now))
}
document.addEventListener('keydown', event => {
  if (!director || !walkKeys[event.code] || event.ctrlKey || event.metaKey || event.altKey) return
  if (event.target.matches('select,textarea') || document.querySelector('dialog[open]')) return
  event.preventDefault()
  held.add(event.code)
  lightKeys()
  const now = performance.now()
  if (stride === undefined) walk(now,now-16)
})
document.addEventListener('keyup', event => { held.delete(event.code); lightKeys() })
addEventListener('blur', () => { held.clear(); lightKeys() })
// Clicking into the scene hands the keyboard back from a dropdown.
$('#stage').addEventListener('pointerdown', () => document.activeElement?.blur(), true)
$('#match').onclick = () => { view.match(); commit() }
$('#place').onclick = () => {
  pause()
  angle = {...view.place(),mm:settings.mm}
  setup('custom')
  director = false
  restart()
}
$('#toggleGrid').onclick = event => event.currentTarget.setAttribute('aria-pressed',view.toggleGrid())
$('#zoom').onclick = () => {
  const expanded = document.body.classList.toggle('expanded')
  $('#zoom use').setAttribute('href',expanded ? '#contract' : '#expand')
  $('#zoom').title = expanded ? 'Exit expanded view' : 'Expand view'
  $('#zoom').setAttribute('aria-label',$('#zoom').title)
}

duration.onchange = () => {
  pause()
  if (!walking()) frame = retime(frame,settings.frames,parseInt(duration.value,10)*FPS)
  configure()
  commit()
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
  const who = (kind==='shoulder' ? 'Past '+names[subject.value]+' · ' : '')+names[settings.subject]
  openExport(settings,frame,[entry(kind)[0],settings.rise ? 'Rise up' : settings.focus ? 'Rack focus' : '',kind==='custom' ? '' : who,settings.mm+' mm'].filter(Boolean).join(' · '))
}
for (const button of document.querySelectorAll('.close')) button.onclick = () => button.closest('dialog').close()
