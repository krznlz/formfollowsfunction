const opening = document.querySelector('.opening')
const clients = opening.querySelector('.clients')
const hero = opening.querySelector('.hero')
const stage = hero.querySelector('.hero-stage')
const wordmark = hero.querySelector('.hero-wordmark')
const buttons = [...hero.querySelectorAll('[data-lang]')]
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let english = false, frame = 0

const board = hero.querySelector('.hero-board')
const fold = hero.querySelector('.hero-fold')
const mask = fold.getContext('2d')
opening.classList.toggle('has-fold', Boolean(mask))
let lastReveal = -1, lastFold = -1

// Keep the window cutouts on the canvas at both endpoints as well. Swapping
// to an external CSS mask there can hide the photograph on a local file URL.
function drawFold(reveal, proportion) {
  if (!mask || (reveal === lastReveal && proportion === lastFold)) return
  lastReveal = reveal
  lastFold = proportion
  const rect = stage.getBoundingClientRect()
  const box = board.getBoundingClientRect()
  const {width, height} = rect
  if (!width || !height) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2, 3360 / Math.max(width, height))
  const panel = {x:box.left - rect.left, y:box.top - rect.top, w:box.width, h:box.height}
  if (fold.width !== Math.round(width * dpr) || fold.height !== Math.round(height * dpr)) {
    fold.width = Math.round(width * dpr)
    fold.height = Math.round(height * dpr)
  }
  mask.setTransform(fold.width / width, 0, 0, fold.height / height, 0, 0)
  mask.clearRect(0, 0, width, height)
  mask.fillStyle = '#fff'
  mask.beginPath()
  mask.moveTo(0, -height)
  mask.lineTo(width, -height)
  mask.lineTo(width, height * (1.15 - reveal * 1.25))
  mask.lineTo(0, height * (1 - reveal * 1.25))
  mask.closePath()

  const point = (x, y) => [panel.x + x * panel.w / 1360, panel.y + y * panel.h / 685.191]
  const mirror = Math.cos(Math.PI * proportion)
  const left = (x, y) => point(342.38 - 2.38 * proportion + x * mirror * (1 - .00695 * proportion), 342.597 + y)
  mask.moveTo(...left(-342.38, 0))
  mask.bezierCurveTo(...left(-342.38, -189.21), ...left(-189.09, -342.597), ...left(0, -342.597))
  mask.bezierCurveTo(...left(189.09, -342.597), ...left(342.38, -189.21), ...left(342.38, 0))
  mask.lineTo(...left(0, 342.594))
  mask.lineTo(...left(0, 0))
  mask.closePath()

  const angle = -Math.PI * proportion / 2
  const cos = Math.cos(angle), sin = Math.sin(angle)
  const right = (x, y) => point(1017.62 + 2.38 * proportion + (x * cos - y * sin) * (1 - .0076 * proportion), 342.597 + x * sin + y * cos)
  mask.moveTo(...right(0, -342.597))
  mask.bezierCurveTo(...right(189.09, -342.597), ...right(342.38, -189.21), ...right(342.38, 0))
  mask.bezierCurveTo(...right(342.38, 189.21), ...right(189.09, 342.594), ...right(0, 342.594))
  mask.lineTo(...right(-332.86 * (1 - proportion), 0))
  mask.lineTo(...right(0, 0))
  mask.lineTo(...right(-332.86 - 9.52 * proportion, -342.597 * (1 - proportion)))
  mask.closePath()
  mask.fill('evenodd')
}

function language(value) {
  english = value
  hero.classList.toggle('show-ff', value)
  document.querySelector('.brand').classList.toggle('is-english', value)
  wordmark.setAttribute('aria-pressed', String(value))
  wordmark.setAttribute('aria-label', value ? 'Form follows function. Показать по-русски' : 'Форма следует за функцией. Показать по-английски')
  buttons.forEach(button => button.setAttribute('aria-pressed', String((button.dataset.lang === 'en') === value)))
}

function ramp(a, b, p) {
  const x = Math.max(0, Math.min(1, (p-a)/(b-a)))
  return x*x*(3-2*x)
}

// Only the space before the clients panel drives the fold. While the panel
// travels up over the sticky hero, the final English frame stays unchanged.
function travel() {
  return Math.max(0, clients.offsetTop - stage.offsetHeight)
}

function paint() {
  frame = 0
  const distance = travel()
  const p = reduce.matches || distance < 1 ? Number(english)
    : Math.min(1, Math.max(0, -opening.getBoundingClientRect().top / distance))
  // RU window → RU white → FF white → FF window. Hold every composition still.
  const enter = ramp(.07, .27, p)
  const turn = ramp(.39, .61, p)
  const exit = ramp(.73, .93, p)
  const reveal = enter - exit
  if (english !== (p >= .5)) language(p >= .5)
  hero.style.setProperty('--turn', turn)
  hero.style.setProperty('--reveal', reveal)
  hero.style.setProperty('--copy', ramp(.19,.28,p) - ramp(.37,.45,p) + ramp(.86,.95,p))
  drawFold(reveal, turn)
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(paint)
}

function choose(next) {
  if (reduce.matches || !travel()) {
    language(next)
    paint()
    return
  }
  const rect = opening.getBoundingClientRect()
  const offset = next ? travel() : 0
  window.scrollTo({top: window.scrollY + rect.top + offset, behavior: 'smooth'})
}

wordmark.addEventListener('click', () => choose(!english))
buttons.forEach(button => button.addEventListener('click', () => choose(button.dataset.lang === 'en')))
window.addEventListener('scroll', schedule, {passive: true})
function resize() {
  lastReveal = -1
  schedule()
}
window.addEventListener('resize', resize)
window.addEventListener('pageshow', resize)
if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage)
reduce.addEventListener('change', schedule)
paint()
