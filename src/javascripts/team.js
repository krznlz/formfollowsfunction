import '../stylesheets/pointer.css'
import '../stylesheets/base.css'
import '../stylesheets/footer.css'
import '../stylesheets/team.css'
import './roll.js'

const one = (selector, root=document) => root.querySelector(selector)
const all = (selector, root=document) => [...root.querySelectorAll(selector)]
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const clamp = t => Math.max(0, Math.min(1, t))
function ease(value, start=0, end=1) {
  const t = clamp((value-start)/(end-start))
  return t*t*(3-2*t)
}
const mast = one('.mast')
const opening = one('.team-opening')
const stage = one('.team-stage')
const windows = all('.exposure')
const words = all('.team-stage h1 > span')
const strip = one('.contact-sheet')
const group = one('.team-group')
const systems = one('.systems-photos')
const systemPeople = all('.person',systems)
const story = one('.engineer-story')
const roster = one('.roster')
const engineers = all('.person', roster)
const marker = one('.roster-mark')
const turns = all('.page-turn').map(root => ({
  root, source: root.firstElementChild, panel: one('.turn-panel',root),
  line: one('.edge',root), content: root.lastElementChild.lastElementChild
}))
let lastY = 0, frame = 0, height, width, tracking, stride
let pinned = false, assemble = false
let groupLayout

// Keep the full group in frame. Tall screens retain the two lines of type.
function measureGroup() {
  const stacked = windows[3].offsetTop !== windows[0].offsetTop
  const h = Math.min(stage.clientHeight, group.clientWidth * (stacked ? 2/3 : 9/16))
  const centre = strip.offsetTop + strip.offsetHeight/2
  const distance = Math.max(0,(h-strip.offsetHeight)/2)
  const keepType = words[0].offsetTop-distance > one('.crumbs').offsetTop+28 &&
    words[1].offsetTop+words[1].offsetHeight+distance < stage.clientHeight-12
  const top = (keepType ? centre : stage.clientHeight/2) - h/2
  group.style.setProperty('--group-height',h+'px')
  group.style.setProperty('--group-top',top+'px')
  groupLayout = {
    start:Math.max(0,strip.offsetTop-top),
    end:Math.max(0,h+top-strip.offsetTop-strip.offsetHeight),
    height:h, keepType, distance, stacked
  }
}

// The two photos translate inside the same aperture, centre pair first.
function drawOpening() {
  if (!pinned) return
  const box = opening.getBoundingClientRect()
  const progress = clamp(-box.top / (box.height - stage.offsetHeight))
  if (progress === drawOpening.previous) return
  drawOpening.previous = progress
  const t = clamp(-box.top / (stage.offsetHeight * 1.28))
  windows.forEach((slot,i) => {
    const start = .08 + .115 * (Math.abs(i-2.5)-.5)
    const p = ease(t,start,start+.56)
    slot.children[0].style.transform = 'translateY('+(-p*56)+'%)'
    slot.children[1].style.transform = 'translateY('+((1-p)*100)+'%)'
  })
  const slide = ease(t)
  const reveal = ease(progress,.48,.66)
  const open = ease(progress,.62,.92)
  const {start,end,height:h,keepType,distance,stacked} = groupLayout
  const move = (keepType ? distance : h*.38)*open
  words[0].style.translate = 6*slide+'vw '+(-move)+'px'
  words[1].style.translate = -6*slide+'vw '+move+'px'
  stage.style.setProperty('--angle',slide*270+'deg')
  stage.style.setProperty('--traverse',.16+.84*slide)
  stage.style.setProperty('--type-offset',move+'px')
  stage.classList.toggle('group-only',!keepType && progress>=.8)
  stage.style.setProperty('--type-opacity',keepType ? 1 : 1-ease(progress,.62,.8))
  stage.style.setProperty('--individuals',1-ease(progress,.65,.69))
  const upper = (start+(h-end-start)*(1-reveal))*(1-open)
  group.style.clipPath = reveal===0 ? 'inset(100% 0 0)' : 'inset('+upper+'px 0 '+(end*(1-open))+'px)'
  // Follow the back row while the aperture opens, then settle on the full frame.
  group.style.setProperty('--drift',(stacked ? 0 : 19*(1-open))+'%')
  group.style.setProperty('--seam','calc(var(--gap) * '+(1-ease(progress,.59,.75))+')')
  group.style.setProperty('--zoom',1+.07*(1-ease(progress,.48,.95)))
}
one('.jump').addEventListener('click', event => {
  if (!motion.matches || event.metaKey || event.ctrlKey || event.shiftKey) return
  event.preventDefault()
  const target = one('#leadership')
  target.focus({preventScroll:true})
  target.scrollIntoView({behavior:'smooth'})
})

// Equal spans of natural scrolling per engineer. Keep most of each span
// still for reading, then slide the next photo over the current portrait.
function showEngineer(index,instant=false) {
  const top = story.getBoundingClientRect().top + scrollY + index*stride
  window.scrollTo({top,behavior:instant ? 'instant' : 'smooth'})
}
engineers.forEach((person,i) => {
  const pick = one('.pick',person)
  pick.addEventListener('click', () => showEngineer(i))
  pick.addEventListener('focus', () => {
    if (pick.matches(':focus-visible')) showEngineer(i,true)
  })
  pick.addEventListener('keydown', e => {
    const to = {ArrowUp:i-1, ArrowDown:i+1, Home:0, End:engineers.length-1}[e.key]
    if (to === undefined) return
    e.preventDefault()
    const index = Math.max(0,Math.min(engineers.length-1,to))
    one('.pick',engineers[index]).focus({preventScroll:true})
  })
})
function drawRoster() {
  if (!tracking) return
  const y = Math.max(0,-story.getBoundingClientRect().top/stride)
  const progress = Math.min(engineers.length-1, Math.floor(y)+ease(y%1,.28,.93))
  if (progress === drawRoster.previous) return
  drawRoster.previous = progress
  const current = Math.round(progress)
  marker.style.setProperty('--shift',progress*marker.parentNode.querySelector('.portrait').offsetHeight/engineers.length+'px')
  marker.style.setProperty('--angle',progress*180+'deg')
  engineers.forEach((person,i) => {
    const active = i === current
    person.classList.toggle('active',active)
    one('.pick',person).setAttribute('aria-pressed',String(active))
    const portrait = one('.portrait',person)
    portrait.setAttribute('aria-hidden',String(!active))
    portrait.style.setProperty('--cover',100*clamp(i-progress)+'%')
    one('img',portrait).style.setProperty('--parallax',2.4*(1-2*clamp(progress-i+1))+'%')
  })
}

// The central portrait leads. All three settle at the same optical centre
// before the existing sweep starts, including when scrolling in reverse.
function drawSystems() {
  if (!assemble) return
  const t = clamp(1-systems.getBoundingClientRect().top/systems.clientHeight)
  if (t===drawSystems.previous) return
  drawSystems.previous=t
  systemPeople.forEach((person,i) => {
    const delay = [ .14, 0, .22 ][i]
    const arrive = ease(t,.08+delay,.75+delay)
    const caption = ease(t,.53+delay*.65,.84+delay*.65)
    person.style.setProperty('--arrival',(1-arrive)*(i===1 ? 5 : 14)+'svh')
    person.style.setProperty('--curtain',100*(1-arrive)+'%')
    person.style.setProperty('--caption-opacity',caption)
    person.style.setProperty('--caption-y',(1-caption)*24+'px')
  })
}

// Rotate one hairline and the incoming surface about a shared, moving axis.
// The previous composition stays visible until the sweep reaches it.
function drawTurn(turn) {
  if (!turn.enabled) return
  const {root, panel, line, content} = turn
  const remaining = root.getBoundingClientRect().bottom - turn.h
  const t = clamp(1-remaining/turn.distance)
  if (t === turn.previous) return
  turn.previous = t
  const angle = Math.PI*(ease(t,.045,.79)-1)
  const x = width*(.5-.14*Math.sin(Math.PI*t)**2)
  const y = (turn.h*.54+1)*(ease(t,0,.48)-ease(t,.63,1))-1
  const r = Math.hypot(width,turn.h)+4
  const dx = r*Math.cos(angle), dy = r*Math.sin(angle)
  const point = (a,b) => a+'px '+b+'px'
  panel.style.clipPath = t<=0 ? 'inset(100% 0 0)' : t>=1 ? 'none' :
    'polygon('+[point(x-dx,y-dy),point(x+dx,y+dy),
      point(x+dx-dy,y+dy+dx),point(x-dx-dy,y-dy+dx)].join(',')+')'
  line.style.transform = 'translate3d('+(x-dx)+'px,'+(y-dy)+'px,0) rotate('+angle+'rad)'
  line.style.opacity = t>0 && t<1 ? 1 : 0
  content.style.transform = 'translateY('+((1-ease(t,.3,.98))*turn.h*.14)+'px)'
  panel.style.pointerEvents = t===0 ? 'none' : ''
}
for (const turn of turns) {
  turn.panel.addEventListener('focusin', () => {
    if (turn.enabled && turn.previous<1) {
      window.scrollBy({top:turn.root.getBoundingClientRect().bottom-turn.h,behavior:'instant'})
    }
  })
}

const portraits = all('.portrait')

const fragments = all('[data-rise],.ordinal,.portrait,figcaption')
const reveal = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(({target,isIntersecting}) => {
    if (!isIntersecting) return
    target.classList.remove('waiting')
    reveal.unobserve(target)
  })
}, {rootMargin:'0px 0px -5% 0px'}) : null
function registerReveals() {
  if (!reveal) return
  fragments.forEach(node => {
    if (!motion.matches || (tracking && roster.contains(node)) || (assemble && systems.contains(node))) {
      reveal.unobserve(node)
      node.classList.remove('waiting','reveal')
    } else if (!node.classList.contains('reveal')) {
      node.classList.add('reveal','waiting')
      reveal.observe(node)
    }
  })
}
document.addEventListener('focusin',e => {
  e.target.closest('.waiting')?.classList.remove('waiting')
})

function draw() {
  frame = 0
  const y = Math.max(0,scrollY)
  const atEnd = turns[1].enabled ? turns[1].root.getBoundingClientRect().bottom<height*1.6
    : turns[1].content.getBoundingClientRect().top < height*.5
  mast.classList.toggle('at-footer',atEnd && !mast.contains(document.activeElement))
  if (y!==lastY || !y) mast.classList.toggle('is-rising', y>0 && y<lastY)
  mast.classList.toggle('away',y>60)
  lastY=y
  if (!motion.matches) return
  drawOpening()
  drawRoster()
  drawSystems()
  turns.forEach(drawTurn)
  for(const photo of portraits) {
    if (tracking && roster.contains(photo)) continue
    const box = photo.getBoundingClientRect()
    if (box.top>=height || box.bottom<=0) continue
    const t = (height-box.top)/(height+box.height)
    one('img',photo).style.setProperty('--parallax',(t-.5)*4.9+'%')
  }
}
function measure() {
  width = document.documentElement.clientWidth
  height = document.documentElement.clientHeight
  const animated = motion.matches
  opening.classList.toggle('pinned',animated)
  pinned = animated && stage.offsetHeight<=height+1
  opening.classList.toggle('pinned',pinned)
  drawOpening.previous = drawRoster.previous = drawSystems.previous = -1
  if (pinned) {
    measureGroup()
  } else {
    stage.classList.remove('group-only')
    for(const node of [...words, ...all('.exposure img'),stage,group]) node.removeAttribute('style')
  }
  assemble = animated && width>760
  if (!assemble) systemPeople.forEach(person => person.removeAttribute('style'))
  const captions = systemPeople.map(person => person.offsetHeight-one('.portrait',person).offsetHeight)
  systems.style.setProperty('--caption-height',Math.max(...captions)+'px')
  tracking = animated && width>760 && height>=540
  story.classList.toggle('tracking',tracking)
  if (tracking) {
    stride = (story.offsetHeight-roster.offsetHeight)/(engineers.length-.75)
  } else {
    engineers.forEach(person => {
      const portrait = one('.portrait',person)
      portrait.removeAttribute('aria-hidden')
      portrait.style.removeProperty('--cover')
      one('.pick',person).removeAttribute('aria-pressed')
    })
  }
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
  registerReveals()
  draw()
}
window.addEventListener('scroll', () => {if (!frame) frame = requestAnimationFrame(draw)}, {passive:true})
window.addEventListener('resize',measure)
window.addEventListener('pageshow',measure)
motion.addEventListener('change', measure)
document.fonts?.ready.then(measure)
measure()
