// Run against a checkout of the tagged source. All output stays inside public/.
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import probe from '@ffprobe-installer/ffprobe'
import { execFileSync as run } from 'node:child_process'
import fs from 'node:fs'
import sharp from 'sharp'
import path from 'node:path'
const root = process.argv[2] || '.'
const sources = ['desktop', 'mobile (1)'].map((s) =>
  path.join(root, 'assets/video/kings-hero-' + s + '.mp4'),
)
fs.mkdirSync('public/assets/video', { recursive: true })
// Start time, crop width, vertical offset, frame count. Split the first shot across the loop boundary.
const cuts = [
  [6.68, 910, 216, 54],
  [27.19, 720, 172],
  [3.19, 720, 350],
  [12.15, 720, 138],
  [24.18, 720, 316],
  [18.19, 720, 240],
  [30.18, 720, 275],
  [6.18, 910, 216, 12],
]
for (let mobile of [false, true]) {
  let name = mobile ? 'mobile' : 'desktop',
    out = 'public/assets/video/kings-hero-' + name
  let count = cuts.length
  let chain =
    cuts
      .slice(0, count)
      .map(([start, w, y, length = 66], i) => {
        let wide = w > 720
        let input = wide ? 0 : 1
        let vf = mobile
          ? wide
            ? 'crop=336:600:401:0,scale=540:960'
            : start === 3.19
              ? 'crop=568:1010:76:270,scale=540:960'
              : 'scale=540:960'
          : wide
            ? 'crop=910:600:168:0,pad=1280:600:370:0:0x07121e'
            : 'crop=720:600:0:' + y + ',pad=1280:600:560:0:0x07121e'
        return (
          '[' +
          input +
          ':v]fps=24,trim=start_frame=' +
          Math.round(start * 24) +
          ':end_frame=' +
          (Math.round(start * 24) + length) +
          ',setpts=N/(24*TB),' +
          vf +
          ',setsar=1,eq=contrast=1.035:saturation=0.94[v' +
          i +
          '];'
        )
      })
      .join('') +
    Array.from({ length: count }, (_, i) => '[v' + i + ']').join('') +
    'concat=n=' +
    count +
    ':v=1:a=0[loop]'
  run(ffmpeg.path, [
    '-v',
    'error',
    '-y',
    ...sources.flatMap((s) => ['-i', s]),
    '-filter_complex',
    chain,
    '-map',
    '[loop]',
    '-an',
    '-c:v',
    'libx264',
    '-threads',
    '4',
    '-preset',
    'slow',
    '-crf',
    mobile ? '23' : '22',
    '-maxrate',
    mobile ? '780k' : '1170k',
    '-bufsize',
    '1500k',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    out + '.mp4',
  ])
  let frame = run(
    ffmpeg.path,
    ['-loglevel', 'error', '-i', out + '.mp4', '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'],
    { maxBuffer: 5000000 },
  )
  await sharp(frame)
    .webp({ quality: 86 })
    .toFile(out + '.webp')
  console.log(
    run(
      probe.path,
      [
        '-v',
        'error',
        '-show_entries',
        'stream=codec_name,width,height,r_frame_rate,duration,bit_rate:format=size',
        '-of',
        'json',
        out + '.mp4',
      ],
      { encoding: 'utf8' },
    ),
  )
}
