// The four stops match the left edges of the plates, minus their 24px gutter.
const section = document.querySelector('.capabilities')
const stage = section.querySelector('.cap-stage')
const entries = [...stage.querySelectorAll('.cap-entry')]
const tabs = [...stage.querySelectorAll('.cap-index a')]
const stops = [131, 247, 362, 477]
const plates = [155, 272, 386, 501]
const nav = stage.querySelector('.cap-index')
const motion = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:570px)')
const portrait = matchMedia('(max-width:760px)')
const clamp = t => Math.max(0, Math.min(1,t))
const smooth = (a,b,value) => {
  const t = clamp((value-a)/(b-a))
  return t*t*(3-2*t)
}
const holds = [.085, .285, .485, .685]
let active = -1, raf = 0, distance = 1

function select(index) {
  if (index === active) return
  entries.forEach((entry, i) => {
    const link = tabs[i]
    link.classList.toggle('crossed', i <= index)
    if (i === index) link.setAttribute('aria-current','step')
    else link.removeAttribute('aria-current')
    entry.classList.toggle('current', i === index)
    entry.inert = i !== index
  })
  active = index
}

// Both sides of a dissolve share one moving left edge. Interpolate the tip
// and edge together to preserve the Figma gutter, even when scrolling back.
function draw() {
  raf = 0
  if (!motion.matches) return
  const p = clamp(-section.getBoundingClientRect().top / distance)
  let slide = 0
  for (let i = 1; i < holds.length; i++) {
    const delta = p - holds[i] + .1
    slide += smooth(-.054, .054, delta)
    tabs[i].style.opacity = smooth(0, .027, Math.abs(delta))
  }
  select(Math.round(slide))
  const left = Math.min(2, Math.floor(slide))
  const interpolate = values => values[left] + (values[left+1] - values[left]) * (slide-left)
  const stop = interpolate(stops) * smooth(0, .045, p)
  const leave = smooth(.767, .83, p)
  const finish = smooth(.835, .98, p)
  const base = portrait.matches ? stop / 590 : stop / 1440
  stage.style.setProperty('--plate-x', (interpolate(plates) / 14.4) + '%')
  entries.forEach((entry, i) => {
    const alpha = clamp(1 - Math.abs(slide - i))
    entry.classList.toggle('visible', alpha > 0)
    entry.style.setProperty('--alpha', alpha * (1-leave))
    entry.style.setProperty('--text-alpha', smooth(.48, .87, alpha) * (1-leave))
  })
  const fill = base + (1 - base) * finish
  stage.style.setProperty('--ink-width', (fill*100).toFixed(4) + '%')
  stage.style.setProperty('--label', 1-leave)
  stage.style.setProperty('--tick', 1-finish)
  nav.inert = leave === 1
}
function queue() {
  if (!raf) raf = requestAnimationFrame(draw)
}
function measure() {
  section.classList.toggle('scrub', motion.matches)
  distance = Math.max(1, section.offsetHeight - stage.offsetHeight)
  active = -1
  if (!motion.matches) {
    entries.forEach(entry => { entry.inert = false })
    tabs.forEach(tab => { tab.removeAttribute('aria-current'); tab.style.opacity = '' })
    nav.inert = false
    return
  }
  draw()
}
function navigate(index) {
  const offset = section.getBoundingClientRect().top + distance * holds[index]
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
