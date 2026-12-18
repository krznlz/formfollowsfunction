import {createFlight} from './flight.js'

// The intro never owns scrolling or keyboard focus. Jump links and restores skip it.
function playIntro() {
  const scene = document.querySelector('.flight')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  if (!scene || reduced.matches || location.hash || window.scrollY > 1 ||
      performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return
  const canvas = scene.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const flight = createFlight(scene, canvas, ctx)
  const events = new AbortController()
  const options = {signal: events.signal, passive: true}
  const photo = document.querySelector('.hero-scene img')
  let ready = photo.complete
  Promise.allSettled([photo.decode(), document.fonts.ready]).then(() => { ready = true })
  let frame, start, previous = -Infinity
  function finish() {
    if (events.signal.aborted) return
    events.abort()
    clearTimeout(deadline)
    cancelAnimationFrame(frame)
    scene.classList.add('is-leaving')
    setTimeout(() => {
      scene.remove()
      canvas.width = canvas.height = 0
    }, 390)
  }
  function tick(now) {
    if (start === undefined) start = now
    const elapsed = now - start
    if (elapsed - previous >= 1000 / 48) {
      previous = elapsed
      flight.draw(Math.min(1, elapsed / 3750))
    }
    if (elapsed >= 3940 && ready) finish()
    else frame = requestAnimationFrame(tick)
  }
  const deadline = setTimeout(finish, 4900)
  for (const type of ['pointerdown', 'wheel', 'touchstart', 'keydown', 'pagehide']) {
    window.addEventListener(type, finish, options)
  }
  window.addEventListener('scroll', () => { if (window.scrollY > 1) finish() }, options)
  window.addEventListener('resize', flight.resize, options)
  document.addEventListener('visibilitychange', finish, options)
  reduced.addEventListener('change', finish, options)
  scene.hidden = false
  flight.resize()
  frame = requestAnimationFrame(tick)
}
playIntro()
