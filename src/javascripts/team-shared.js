import '../stylesheets/pointer.css'
import '../stylesheets/base.css'
import '../stylesheets/footer.css'
import '../stylesheets/team-shared.css'
import './roll.js'
import './brief-open.js'
import {clamp, ease, sweep} from './sweep.js'
export {clamp, ease, sweep}

export const one = (selector, root=document) => root.querySelector(selector)
export const all = (selector, root=document) => [...root.querySelectorAll(selector)]
export const motion = matchMedia('(prefers-reduced-motion: no-preference)')
export const turns = all('.page-turn').map(root => ({
  root, source: root.firstElementChild, panel: one('.turn-panel',root),
  line: one('.edge',root), content: root.lastElementChild.lastElementChild
}))

// Rotate one hairline and the incoming surface about a shared, moving axis.
// The previous composition stays visible until the sweep reaches it.
export function drawTurn(turn) {
  const width = document.documentElement.clientWidth
  if (!turn.enabled) return
  const {root, panel, line, content} = turn
  const remaining = root.getBoundingClientRect().bottom - turn.h
  const t = clamp(1-remaining/turn.distance)
  if (t === turn.previous) return
  turn.previous = t
  sweep(panel,line,width,turn.h,t)
  content.style.transform = 'translateY('+((1-ease(t,.3,.98))*turn.h*.14)+'px)'
}

for (const turn of turns) {
  turn.panel.addEventListener('focusin', () => {
    if (turn.enabled && turn.previous<1) {
      window.scrollBy({top:turn.root.getBoundingClientRect().bottom-turn.h,behavior:'instant'})
    }
  })
}

export function measureTurns() {
  const animated = motion.matches
  for(const turn of turns) {
    const {root,panel,content,source} = turn
    root.classList.toggle('turning',animated)
    turn.h = panel.offsetHeight
    turn.enabled = animated && content.offsetHeight+32<=turn.h
    turn.previous = -1
    root.classList.toggle('turning',turn.enabled)
    if (turn.enabled) {
      root.style.setProperty('--stay',Math.min(0,turn.h-source.offsetHeight)+'px')
      turn.distance = turn.h*1.36
    } else {
      content.style.transform = panel.style.clipPath = panel.style.pointerEvents = ''
    }
  }
}

const reveal = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(({target,isIntersecting}) => {
    if (!isIntersecting) return
    target.classList.remove('waiting')
    reveal.unobserve(target)
  })
}, {rootMargin:'0px 0px -5% 0px'}) : null
export function observeReveals(fragments, skip = () => false) {
  return function registerReveals() {
    if (!reveal) return
    fragments.forEach(node => {
      if (!motion.matches || skip(node)) {
        reveal.unobserve(node)
        node.classList.remove('waiting','reveal')
      } else if (!node.classList.contains('reveal')) {
        node.classList.add('reveal','waiting')
        reveal.observe(node)
      }
    })
  }
}
document.addEventListener('focusin',e => {
  e.target.closest('.waiting')?.classList.remove('waiting')
})
