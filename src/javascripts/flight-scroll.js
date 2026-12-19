import {createFlight} from './flight.js'

const section = document.querySelector('.flight')
const stage = section.querySelector('.flight-stage')
const canvas = stage.querySelector('canvas')
const footer = document.querySelector('.fz-contact')
const bridge = document.querySelector('.closing-bridge')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let flight, frame, last = -1, dirty = true

function draw() {
  frame = 0
  if (section.hidden) return
  const {top, bottom, height} = section.getBoundingClientRect()
  if (bottom < 0 || top > window.innerHeight + 64) return
  if (!flight) {
    const context = canvas.getContext('2d')
    if (!context) { section.hidden = true; return }
    flight = createFlight(stage, canvas, context)
  }
  if (dirty) {
    flight.resize()
    last = -1
    dirty = false
  }
  // Hold the first street drawing while the line uncovers the white page.
  const entry = bridge.offsetHeight
  const travel = Math.max(1, height - stage.clientHeight - entry)
  const p = Math.min(1, Math.max(0, (-top - entry) / travel))
  // Start at the glazing (z=0 at .585). Expand the inversion from the
  // window and let the last engineering lines recede as the footer rises.
  const u = Math.max(0, Math.min(1, (p - .55) / .245))
  const radius = u*u*(3-2*u)
  stage.style.setProperty('--window', (radius * 116 + .01) + 'vmax')
  stage.classList.toggle('crossing', u > 0 && u < 1)
  stage.classList.toggle('night', u === 1)
  stage.classList.toggle('dark', radius > .48)
  const cover = Math.max(0, window.innerHeight - bottom)
  canvas.style.opacity = cover > 0 ? 1 - .92 * Math.min(1, cover / Math.max(1, footer.offsetHeight)) : ''
  if (p === last) return
  flight.draw(p)
  last = p
}
function schedule() {
  if (!frame && !section.hidden) frame = requestAnimationFrame(draw)
}
function resize() {
  dirty = true
  section.hidden = reduced.matches
  if (section.hidden) canvas.width = canvas.height = 0
  schedule()
}
window.addEventListener('scroll', schedule, {passive:true})
window.addEventListener('resize', resize)
window.addEventListener('pageshow', resize)
reduced.addEventListener('change', resize)
resize()
