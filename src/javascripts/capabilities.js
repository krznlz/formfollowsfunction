// The four stops match the left edges of the plates, minus their 24px gutter.
const section = document.querySelector('.capabilities')
const stage = section.querySelector('.cap-stage')
const entries = [...stage.querySelectorAll('.cap-entry')]
const tabs = [...stage.querySelectorAll('.cap-index a')]
const stops = [131, 247, 362, 477]
const motion = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:570px)')
const portrait = matchMedia('(max-width:760px)')
const clamp = t => Math.max(0, Math.min(1,t))
let active = -1, raf = 0, distance = 0, top = 0, last = 0, progress = 0

function select(index, animated) {
  if (index === active) return
  entries.forEach((entry, i) => {
    const link = tabs[i]
    const crossed = i <= index
    if (animated && link.classList.contains('crossed') !== crossed && link.animate) {
      link.getAnimations().filter(a => a.id === 'cross').forEach(a => a.cancel())
      link.animate([{opacity:1}, {opacity:0,offset:.4}, {opacity:0,offset:.52}, {opacity:1}],
        {id:'cross', duration:340, easing:'linear'})
    }
    link.classList.toggle('crossed', crossed)
    if (i === index) link.setAttribute('aria-current','step')
    else link.removeAttribute('aria-current')
    entry.classList.toggle('current', i === index)
    entry.inert = motion.matches && i !== index
  })
  active = index
}

function draw(now) {
  raf = 0
  if (!motion.matches) return
  const y = top - section.getBoundingClientRect().top
  const target = clamp(y / distance)
  const dt = Math.min(60, now - last)
  last = now
  const snap = y < -stage.clientHeight || y > distance + stage.clientHeight || dt <= 0
  progress += (target - progress) * (snap ? 1 : 1 - Math.exp(-dt / 74))
  if (Math.abs(target - progress) < .0002) progress = target
  const slide = clamp((progress - .06) / .76) * 3
  const i = Math.min(2, Math.floor(slide))
  const stop = stops[i] + (stops[i + 1] - stops[i]) * (slide - i)
  const part = portrait.matches ? .15 + slide * .222 : stop / 1440
  const tail = clamp((progress - .84) / .16)
  const fill = progress < .06 ? part * progress / .06 : part + (1 - part) * tail
  stage.style.setProperty('--ink-width', (fill * 100).toFixed(3) + '%')
  select(Math.round(slide), !snap)
  if (progress !== target) queue()
}
function queue() {
  if (!raf) raf = requestAnimationFrame(draw)
}
function measure() {
  section.classList.toggle('scrub', motion.matches)
  top = document.querySelector('.mast').offsetHeight
  distance = Math.max(1, section.offsetHeight - stage.offsetHeight)
  progress = clamp((top - section.getBoundingClientRect().top) / distance)
  active = -1
  last = 0
  if (!motion.matches) {
    entries.forEach(entry => { entry.inert = false })
    tabs.forEach(tab => tab.removeAttribute('aria-current'))
    return
  }
  select(Math.round(clamp((progress - .06) / .76) * 3), false)
  queue()
}
function navigate(index) {
  const offset = section.getBoundingClientRect().top - top + distance * (.06 + .76 * index / 3)
  window.scrollTo({top:window.scrollY + offset, behavior:'instant'})
  queue()
}
tabs.forEach((tab,i) => {
  tab.addEventListener('click', event => {
    if (!motion.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return
    event.preventDefault()
    navigate(i)
  })
  tab.addEventListener('keydown', event => {
    const next = {ArrowLeft:(i+3)%4, ArrowRight:(i+1)%4, Home:0, End:3}[event.key]
    if (next === undefined || !motion.matches) return
    event.preventDefault()
    navigate(next)
    tabs[next].focus({preventScroll:true})
  })
})
motion.addEventListener('change', measure)
window.addEventListener('scroll', queue, {passive:true})
window.addEventListener('resize', measure)
window.addEventListener('pageshow', measure)
measure()
const initial = entries.findIndex(entry => '#' + entry.id === location.hash)
if (initial >= 0 && motion.matches) requestAnimationFrame(() => navigate(initial))
