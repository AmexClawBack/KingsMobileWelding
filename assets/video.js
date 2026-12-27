const video = document.querySelector('.hero video')
const button = document.querySelector('.play')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const portrait = matchMedia('(max-width: 700px)')
let visible = false
let stopped = reduced.matches || navigator.connection?.saveData || false
function reflect() {
  const playing = !video.paused
  button.setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' background video')
  button.classList.toggle('playing', playing)
}
async function update() {
  if (!visible || document.hidden || stopped) {
    video.pause()
    return
  }
  const file = '/assets/video/kings-hero-' + (portrait.matches ? 'mobile' : 'desktop') + '.mp4'
  if (video.getAttribute('src') !== file) {
    video.classList.remove('ready')
    video.poster = file.replace('.mp4', '.webp')
    video.src = file
    video.muted = true
  }
  try {
    await video.play()
  } catch (err) {
    if (err.name !== 'AbortError') {
      stopped = true
      reflect()
    }
  }
}
video.onplaying = () => {
  video.classList.add('ready')
  reflect()
}
video.onpause = reflect
video.onerror = () => {
  video.classList.remove('ready')
  button.hidden = true
}
button.hidden = false
button.onclick = () => {
  stopped = !video.paused
  update()
}
portrait.onchange = update
reduced.onchange = () => {
  stopped = reduced.matches
  update()
}
document.addEventListener('visibilitychange', update)
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  update()
}).observe(video)
