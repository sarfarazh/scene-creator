import { BufferTarget, CanvasSource, Mp4OutputFormat, Output, canEncodeVideo } from 'mediabunny'

export async function testClip(canvas, renderFrame, signal, report) {
  const fps = 24
  const count = 2 * fps
  const {width,height} = canvas
  if (!await canEncodeVideo('avc',{width,height,bitrate:4000000})) {
    throw new Error('H.264 encoding unavailable')
  }
  const output = new Output({format:new Mp4OutputFormat(),target:new BufferTarget()})
  const source = new CanvasSource(canvas,{codec:'avc',bitrate:4000000})
  output.addVideoTrack(source,{frameRate:fps})
  await output.start()
  try {
    for(let i=0; i<count; i++) {
      signal.throwIfAborted()
      renderFrame(i/(count-1))
      await source.add(i/fps,1/fps)
      report(i+1,count)
      if(i%4===0) await new Promise(resolve=>setTimeout(resolve,0))
    }
    await output.finalize()
    return new Blob([output.target.buffer],{type:'video/mp4'})
  } catch (error) {
    await output.cancel()
    throw error
  }
}
