import { drawSkyline } from './skyline.js'

const hero = document.querySelector('.hero')
const mast = document.querySelector('.mast')
const stage = hero.querySelector('.hero-stage')
const scene = hero.querySelector('.hero-scene')
const board = hero.querySelector('.hero-board')
const plan = hero.querySelector('.hero-plan')
const veil = hero.querySelector('.hero-veil')
const drawing = plan.getContext('2d')
const mask = veil.getContext('2d')
const trace = hero.querySelector('.hero-trace')
const entry = trace.querySelector('.trace-entry')
const outline = trace.querySelector('.trace-mark')
const sign = hero.querySelector('.hero-sign')
const wordmark = hero.querySelector('.hero-wordmark')
const languages = hero.querySelectorAll('[data-lang]')
const statement = hero.querySelector('.hero-statement')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const portrait = matchMedia('(max-aspect-ratio: 6/5)')
const clamp = x => Math.max(0, Math.min(1, x))
const mix = (a, b, t) => a + (b - a) * t
function step(from, to, p) {
  const x = clamp((p - from) / (to - from))
  return x * x * (3 - 2 * x)
}

let width, height, dpr, panel, photo, travel
let lastView, lastMask, scheduled = false
let english = false, flip = 0, flipStart = 0, flipFrom = 0

// Coordinates in the logo's original 1360 × 685.191 viewBox.
// Cut both apertures out of one path so their edges stay crisp at any scale.
function cutWindow(proportion) {
  if (proportion === lastMask) return
  lastMask = proportion
  mask.setTransform(dpr, 0, 0, dpr, 0, 0)
  mask.clearRect(0, 0, width, height)
  mask.fillStyle = '#fff'
  mask.beginPath()
  mask.rect(0, 0, width, height)
  const point = (x, y) => [panel.x + x * panel.w / 1360, panel.y + y * panel.h / 685.191]
  const mirror = Math.cos(Math.PI * proportion)
  const left = (x, y) => point(342.38 + x * mirror, 342.597 + y)
  mask.moveTo(...left(-342.38, 0))
  mask.bezierCurveTo(...left(-342.38, -189.21), ...left(-189.09, -342.597), ...left(0, -342.597))
  mask.bezierCurveTo(...left(189.09, -342.597), ...left(342.38, -189.21), ...left(342.38, 0))
  mask.lineTo(...left(0, 342.594))
  mask.lineTo(...left(0, 0))
  mask.closePath()

  const angle = -Math.PI * proportion / 2
  const cos = Math.cos(angle), sin = Math.sin(angle)
  const right = (x, y) => point(1017.62 + x * cos - y * sin, 342.597 + x * sin + y * cos)
  mask.moveTo(...right(0, -342.597))
  mask.bezierCurveTo(...right(189.09, -342.597), ...right(342.38, -189.21), ...right(342.38, 0))
  mask.bezierCurveTo(...right(342.38, 189.21), ...right(189.09, 342.594), ...right(0, 342.594))
  mask.lineTo(...right(-332.86 * (1 - proportion), 0))
  mask.lineTo(...right(0, 0))
  mask.lineTo(...right(-332.86 - 9.52 * proportion, -342.597 * (1 - proportion)))
  mask.closePath()
  mask.fill('evenodd')
}

function drawPlan(t) {
  if (lastView === t) return
  lastView = t
  drawing.setTransform(dpr, 0, 0, dpr, 0, 0)
  drawing.clearRect(0, 0, width, height)
  const startScale = portrait.matches ? Math.min((height - mast.offsetHeight) / 1320, width / 655) : height / 720
  const scale = mix(startScale, photo.w / 1330.8, t)
  const centerX = mix(portrait.matches ? width * .50 - 181 * scale : width / 2, width / 2, t)
  const centerY = mix(portrait.matches ? mast.offsetHeight + (height - mast.offsetHeight) * .27 : height / 2, photo.y + 363.14 * scale, t)
  drawing.translate(centerX, centerY)
  drawing.scale(scale, scale)
  drawing.translate(-640, -360)
  drawSkyline(drawing, t)
}

function render(now) {
  scheduled = false
  if (flip !== Number(english)) {
    const progress = reduced.matches ? 1 : step(0, 540, now - flipStart)
    flip = mix(flipFrom, Number(english), progress)
    if (progress < 1) schedule()
  }
  const rect = hero.getBoundingClientRect()
  if (rect.bottom < 0 || rect.top > height) {
    mast.classList.remove('over-hero')
    return
  }
  // With reduced motion the same cutout is visible without a pinned scroll.
  const p = travel ? clamp(-rect.top / travel) : .74
  const flight = step(0, .47, p)
  const reveal = step(.587, .675, p)
  const opening = p < .435
  const expand = step(.84, .97, p)
  const name = step(.64, .70, p)
  const caption = opening ? 1 - step(.04, .23, p) : step(.67, .72, p) * (1 - step(.765, .83, p))
  if (p < .675) drawPlan(flight)
  if (p > .53 && p < .97) cutWindow(flip)
  hero.classList.toggle('is-opening', opening)
  mast.classList.toggle('over-hero', p < .88)
  plan.style.opacity = (1 - .42 * step(.455, .535, p)) * (1 - reveal)
  scene.style.opacity = reveal
  veil.style.opacity = step(.536, .59, p) * (1 - expand)
  trace.style.opacity = 1 - step(.588, .66, p)
  entry.style.strokeDashoffset = 1 - step(.35, .423, p)
  entry.style.opacity = 1 - step(.425, .49, p)
  outline.style.strokeDashoffset = 1 - step(.42, .58, p)
  sign.style.setProperty('--name', name)
  sign.style.setProperty('--name-shift', (16 * (1 - name) - (portrait.matches ? 0 : panel.h * .232 * expand)) + 'px')
  sign.inert = name < .5
  // Only the Russian mark has an empty lower-left corner for the caption.
  statement.style.opacity = opening ? caption : portrait.matches ? name : caption * (1 - flip)
}

function schedule() {
  if (!scheduled) {
    scheduled = true
    requestAnimationFrame(render)
  }
}

function resize() {
  hero.classList.toggle('has-scroll', !reduced.matches)
  width = stage.clientWidth
  height = stage.clientHeight
  const frame = stage.getBoundingClientRect()
  const box = board.getBoundingClientRect()
  panel = { x: box.left - frame.left, y: box.top - frame.top, w: box.width, h: box.height }
  const w = portrait.matches ? Math.max(panel.w, width) : Math.max(width, panel.w * 1.1484, height * 16 / 9)
  const h = w * 9 / 16
  const y = portrait.matches ? panel.y + panel.h / 2 - h / 2 : Math.max(height - h, panel.y + panel.h / 2 - h * .57063)
  photo = { w, y }
  stage.style.setProperty('--half-photo', (h / 2) + 'px')
  Object.assign(scene.style, { width: w + 'px', top: y + 'px', bottom: 'auto' })
  entry.setAttribute('d', 'M' + (-panel.x * 1360 / panel.w) + ' 342.597H684.755')
  dpr = Math.min(window.devicePixelRatio || 1, 2, 3360 / Math.max(width, height))
  for (const canvas of [plan, veil]) {
    canvas.width = Math.round(dpr * width)
    canvas.height = Math.round(dpr * height)
  }
  lastMask = lastView = null
  travel = reduced.matches ? 0 : hero.offsetHeight - height
  render(performance.now())
  hero.classList.add('is-ready')
}

function language(showEnglish) {
  if (showEnglish === english) return
  english = showEnglish
  flipFrom = flip
  flipStart = performance.now()
  document.body.classList.toggle('show-ff', english)
  wordmark.setAttribute('aria-pressed', String(english))
  wordmark.setAttribute('aria-label', english ? 'Form follows function. Показать знак ФЗ' : 'Форма следует за функцией. Показать знак FF')
  for (const button of languages) {
    button.setAttribute('aria-pressed', String((button.dataset.lang === 'en') === english))
  }
  schedule()
}

if (drawing && mask) {
  wordmark.addEventListener('click', () => language(!english))
  for (const button of languages) {
    button.addEventListener('click', () => language(button.dataset.lang === 'en'))
  }
  window.addEventListener('resize', resize)
  window.addEventListener('scroll', schedule, {passive: true})
  window.addEventListener('pageshow', schedule)
  reduced.addEventListener('change', resize)
  resize()
} else {
  hero.classList.add('is-static')
}
