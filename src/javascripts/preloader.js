import {makeSign} from './sign.js'

// Never hold navigation, scroll restoration or keyboard focus behind the splash.
function playIntro() {
  const scene = document.querySelector('.loader')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  if (!scene || reduced.matches || location.hash || window.scrollY > 1 ||
      performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return

  const events = new AbortController()
  const options = {signal: events.signal, passive: true}
  const mark = scene.querySelector('.loader-sign')
  const rotate = makeSign(mark, 265)
  const figures = [...scene.querySelectorAll('i')]
  const stops = [.056, .436, .669, .961]
  const photo = document.querySelector('.hero-scene img')
  let ready = false, frame, start, lastChange = 0, progress = 0, previous
  scene.hidden = false
  Promise.allSettled([photo.decode?.(), document.fonts?.ready]).then(() => { ready = true })

  function finish() {
    if (events.signal.aborted) return
    events.abort()
    clearTimeout(deadline)
    cancelAnimationFrame(frame)
    scene.classList.add('is-leaving')
    setTimeout(() => scene.remove(), 390)
  }
  function tick(now) {
    if (start === undefined) start = previous = now
    const elapsed = now - start
    const dt = now - previous
    previous = now
    if (mark.animate && elapsed - lastChange >= 405) {
      rotate()
      lastChange = elapsed
    }
    // Hold the final segment until the hero and fonts are available.
    progress = Math.min(ready || elapsed > 3700 ? 1 : .9, progress + dt / 1640)
    scene.style.setProperty('--loaded', progress)
    figures.forEach((shape, i) => shape.classList.toggle('lit', progress >= stops[i]))
    if (progress === 1) setTimeout(finish, 190)
    else frame = requestAnimationFrame(tick)
  }
  const deadline = setTimeout(finish, 4500)
  for (const type of ['pointerdown', 'wheel', 'touchstart', 'keydown', 'pagehide']) {
    window.addEventListener(type, finish, options)
  }
  window.addEventListener('scroll', () => { if (window.scrollY > 1) finish() }, options)
  document.addEventListener('visibilitychange', finish, options)
  reduced.addEventListener('change', finish, options)
  frame = requestAnimationFrame(tick)
}
playIntro()
