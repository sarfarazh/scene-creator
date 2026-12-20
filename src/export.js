import { FPS } from './shot.js'

function png(canvas) {
  return new Promise((resolve,reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed')), 'image/png'))
}

export function createExporter(view) {
  const dialog = document.querySelector('#output')
  const $ = selector => dialog.querySelector(selector)
  const status = $('#status')
  const video = $('video')
  const progress = $('progress')
  const urls = []
  let settings, frame, job

  function cleanup() {
    video.pause()
    video.removeAttribute('src')
    video.load()
    video.hidden = true
    $('#results').replaceChildren()
    urls.splice(0).forEach(url => URL.revokeObjectURL(url))
  }

  function choose() {
    cleanup()
    $('#outputTitle').textContent = 'Export'
    $('#choices').hidden = false
    $('#again').hidden = $('#cancel').hidden = progress.hidden = true
    const { width, height, seconds } = settings
    status.textContent = width+' × '+height+' · '+seconds+' s · '+FPS+' fps · Frame '+(frame+1)
  }

  function addFile(blob,label,suffix) {
    const kind = blob.type === 'video/mp4' ? 'mp4' : 'png'
    const name = [settings.walking ? 'walk' : settings.street ? 'street' : 'handoff',settings.kind+(settings.rise ? '-rise' : '')+(settings.focus ? '-'+settings.focus.join('-to-') : ''),settings.subject,settings.portrait?'9x16':'16x9',suffix].join('-')+'.'+kind
    const file = new File([blob], name, {type:blob.type})
    const url = URL.createObjectURL(file)
    urls.push(url)
    const card = document.createElement('div')
    card.className = 'file'
    if (kind === 'mp4') {
      video.src = url
      video.hidden = false
    } else {
      const image = new Image()
      image.alt = label
      image.src = url
      card.append(image)
    }
    const controls = document.createElement('div')
    controls.className = 'downloads'
    const save = document.createElement('a')
    save.className = 'primary'
    save.href = url
    save.download = file.name
    save.textContent = 'Save '+label
    controls.append(save)
    if (navigator.canShare?.({files:[file]})) {
      const share = document.createElement('button')
      share.setAttribute('aria-label','Share '+label)
      share.title = 'Share '+label
      share.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 15V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2"/></svg>'
      share.onclick = async () => {
        try { await navigator.share({files:[file]}) }
        catch(error) {
          if (error.name !== 'AbortError') status.textContent = 'Sharing unavailable. Use Save to download.'
        }
      }
      controls.append(share)
    }
    card.append(controls)
    $('#results').append(card)
  }

  async function render(mode) {
    if (job) return
    job = new AbortController()
    const {signal} = job
    const {frames,width,height,seconds} = settings
    const movie = mode === 'movie'
    const pair = mode === 'pair'
    $('#choices').hidden = true
    $('#outputTitle').textContent = movie ? 'Full shot' : pair ? 'First and last frames' : 'Current frame'
    status.textContent = movie ? 'Checking H.264 support…' : 'Preparing image…'
    progress.hidden = $('#cancel').hidden = !movie
    progress.max = frames
    progress.value = 0
    const report = n => {
      progress.value = n
      status.textContent = 'Encoding frame '+n+' of '+frames
    }
    let loading = false
    try {
      loading = movie
      const encode = movie ? (await import('./video.js')).encodeClip : null
      loading = false
      signal.throwIfAborted()
      const files = await view.capture(async (canvas,draw) => {
        if (movie) {
          const blob = await encode(canvas,draw,signal,report,frames)
          return [[blob,'MP4',seconds+'s']]
        }
        const images = []
        for (const index of pair ? [0,frames-1] : [frame]) {
          signal.throwIfAborted()
          draw(index)
          const label = pair ? (index === 0 ? 'first' : 'last') : 'PNG'
          images.push([await png(canvas),label,'frame-'+String(index+1).padStart(3,'0')])
        }
        return images
      })
      signal.throwIfAborted()
      for (const result of files) addFile(...result)
      status.textContent = width+' × '+height+' · '+(movie ? seconds+' s · '+FPS+' fps · Silent' :
        pair ? 'PNG · Frames 1 and '+frames : 'PNG · Frame '+(frame+1))
    } catch (error) {
      cleanup()
      if (signal.aborted) {
        choose()
        status.textContent = 'Export cancelled. Your shot is unchanged.'
      } else {
        console.error(error)
        status.textContent = loading ? 'The video tool did not load. PNG export still works. To retry MP4, reload the page. This resets your shot.' :
          movie ? 'Could not create MP4. Try a browser with H.264 encoding support or save PNG frames instead.' :
          'Could not create the image. Please try again.'
      }
    } finally {
      progress.hidden = $('#cancel').hidden = true
      $('#again').hidden = !$('#choices').hidden
      job = null
    }
  }

  for (const mode of ['movie','still','pair']) $('#'+mode).onclick = () => render(mode)
  $('#cancel').onclick = () => job?.abort()
  $('#again').onclick = choose
  dialog.onclose = () => {
    job?.abort()
    cleanup()
  }

  return (shot, index, description) => {
    if (job) return
    settings = shot
    frame = index
    $('#summary').textContent = description
    choose()
    dialog.showModal()
  }
}
