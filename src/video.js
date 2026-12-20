import { BufferTarget, CanvasSource, Mp4OutputFormat, Output, canEncodeVideo } from 'mediabunny'

import { FPS } from './shot.js'

export async function encodeClip(canvas, renderFrame, signal, report, count) {
  const {width,height} = canvas
  if (!await canEncodeVideo('avc',{width,height,bitrate:4000000})) {
    throw new Error('H.264 encoding unavailable')
  }
  signal.throwIfAborted()
  const output = new Output({format:new Mp4OutputFormat(),target:new BufferTarget()})
  const source = new CanvasSource(canvas,{codec:'avc',bitrate:4000000})
  output.addVideoTrack(source,{frameRate:FPS})
  try {
    await output.start()
    for(let i=0; i<count; i++) {
      signal.throwIfAborted()
      renderFrame(i)
      await source.add(i/FPS,1/FPS)
      report(i+1,count)
      if(i%4===0) await new Promise(resolve=>setTimeout(resolve,0))
    }
    signal.throwIfAborted()
    await output.finalize()
    return new Blob([output.target.buffer],{type:'video/mp4'})
  } catch (error) {
    await output.cancel().catch(() => {})
    throw error
  }
}
