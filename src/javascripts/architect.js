import {one, all, motion, clamp, ease, turns, measureTurns, drawTurn, observeReveals} from './team-shared.js'
import '../stylesheets/architect.css'

const opening = one('.profile-opening')
const mast = one('.mast')
const role = one('.profile-role')
const stage = one('.role-stage')
const description = one('p', stage)
const marks = all('.symbol', stage)
const ruler = one('.measure')
const footer = turns[0]
const registerReveals = observeReveals(all('[data-rise], .figures li, .profile-end'))
let lastY = 0, frame = 0, reading = false

// Keep the original text nodes' spaces and non-breaking pairs when the type fills.
const words = description.textContent.split(' ').map(text => {
  const word = document.createElement('span')
  word.textContent = text
  return word
})
description.replaceChildren(...words.flatMap((word,i) => i ? [' ', word] : [word]))

function paintRole(progress) {
  if (paintRole.last === progress) return
  paintRole.last = progress
  const head = progress * (words.length + 2)
  words.forEach((word,i) => {
    const t = ease(head, i, i+3)
    word.style.color = t === 1 ? '' : 'color-mix(in srgb, var(--ink) '+100*t+'%, var(--graphite))'
  })
  marks.forEach((mark,i) => {
    const t = ease(progress * marks.length, i, i+1)
    mark.style.rotate = t*180+'deg'
    mark.style.opacity = .24+.76*t
  })
}

function draw() {
  frame = 0
  const y = Math.max(0,scrollY)
  const height = document.documentElement.clientHeight
  const atEnd = footer.enabled ? footer.root.getBoundingClientRect().bottom < height*1.6
    : footer.content.getBoundingClientRect().top < height*.5
  mast.classList.toggle('at-footer',atEnd && !mast.contains(document.activeElement))
  if (y!==lastY || !y) mast.classList.toggle('is-rising', y>0 && y<lastY)
  mast.classList.toggle('away',y>60)
  lastY=y
  if (!motion.matches) return

  const box = role.getBoundingClientRect()
  const t = clamp(y/opening.offsetHeight)
  const fill = ease(1-ruler.getBoundingClientRect().top/height,.05,.74)
  opening.style.setProperty('--drift',(2.6-t*5)+'%')
  opening.style.setProperty('--angle',t*180+'deg')
  opening.style.setProperty('--traverse',.16+.84*ease(t,0,.78))
  if (reading) paintRole(clamp((height*.16-box.top)/(box.height-stage.offsetHeight)))
  ruler.style.setProperty('--progress',fill)
  drawTurn(footer)
}

function measure() {
  reading = motion.matches && stage.offsetHeight<=document.documentElement.clientHeight+1
  role.classList.toggle('reading',reading)
  if (!reading) paintRole(1)
  if (!motion.matches) {
    opening.removeAttribute('style')
    ruler.removeAttribute('style')
  }
  measureTurns()
  registerReveals()
  draw()
}

one('.jump').addEventListener('click', event => {
  if (!motion.matches || event.metaKey || event.ctrlKey || event.shiftKey) return
  event.preventDefault()
  role.focus({preventScroll:true})
  role.scrollIntoView({behavior:'smooth'})
})
// Reveal the link again when tabbing back from the swept-in footer.
one('.profile-end a').addEventListener('focus', event => {
  if (event.target.matches(':focus-visible') && footer.enabled && footer.previous>0) {
    window.scrollBy({top:footer.root.getBoundingClientRect().bottom-footer.h-footer.distance,behavior:'instant'})
  }
})
window.addEventListener('scroll', () => {if (!frame) frame = requestAnimationFrame(draw)}, {passive:true})
window.addEventListener('resize',measure)
window.addEventListener('pageshow',measure)
motion.addEventListener('change',measure)
document.fonts?.ready.then(measure)
measure()
