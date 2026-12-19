import '../stylesheets/pointer.css'
import '../stylesheets/base.css'
import '../stylesheets/footer.css'
import '../stylesheets/services.css'
import '../stylesheets/service-detail.css'
import '../stylesheets/master-plan.css'
import { mountMasterPlan } from './master-plan.js'
import './roll.js'
// ФЗ • Чертежи • начало
// Было import {planView} from './quarter.js'
// ФЗ • Чертежи v2 • начало
// Было graphite-v1
import '../stylesheets/graphite-v2.css'
// ФЗ • Поворот к списку • начало
// Подключение ["v2","import {planView} from './graphite-v2.js'"]
import {planView} from './graphite-v2.js'
import '../stylesheets/paper-turn.css'
import {mountPaperTurn} from './paper-turn.js'
// ФЗ • Поворот к списку • конец
// ФЗ • Чертежи v2 • конец
// ФЗ • Чертежи • конец

const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const mast = one('.mast')
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const clamp = t => Math.max(0, Math.min(1, t))
function smooth(t) { t=clamp(t); return t*t*(3-2*t) }
const css = (el,key,value) => el.style.setProperty(key,value)
const current = (el,selected) => el.classList.toggle('active',selected)
const compare = one('.comparison')
const screen = one('.compare-screen')
const panels = all('.compare-copy')
const descriptions = all('.compare-description')
const headings = all('.compare-copy h2')
const dots = all('.compare-dots button')
const tabs = all('.comparison .sv-tabs a')
const figure = one('.evolution')
const drawing = compare && planView(figure)
const paperTurn = compare && mountPaperTurn(compare,screen,motion)
const sheetLabels = [
  'Мастер-план жилого квартала с озеленённым двором',
  'На плане поднимаются корпуса. На втором эскизе виден фасад северного корпуса',
  'Поверх эскизов лежит план типового этажа северного корпуса',
  'Разрез восьмиэтажного корпуса и увеличенный узел примыкания перекрытия к фасаду'
]
const schedule = one('.schedule')
const timeline = one('.schedule-screen')
const periods = all('.periods button')
const months = all('.months i')
const turn = one('.turn')
const source = one('.turn-source')
const mask = one('.turn-mask')
const rule = one('.turn-line')
const footer = one('.fz-contact')
const rows = all('.focus-list li')
const dark = all('[data-night]')
const zoom = one('.zoom')
const master = one('.master-plan') && mountMasterPlan(motion)
const photo = one('.hero-pair figure')
const hero = one('.sv-hero')
const heroFrame = one('.sv-hero-frame')
let fixedTime=false, spinning=false, height, width, lastY=scrollY, frame=0
let selected=-1, period=0, step=0, interval=0, overlap=0

// Use native scrolling. The space after the sticky frame sets the pace.
let lastTravel=-1, lastRelease=0
function updateHero(){
  const bounds=hero.getBoundingClientRect()
  const inset=mast.offsetHeight
  mast.classList.toggle('over-plan',bounds.bottom>inset)
  const view=heroFrame.offsetHeight
  const distance=bounds.height-view
  const t=distance>1 ? clamp((inset-bounds.top)/distance) : 0
  if(t!==lastTravel){
    lastTravel=t
    css(heroFrame,'--travel',t*.75+smooth(t)*.25)
  }
  // Ease the plan into the page's normal speed as the tabs rise into view.
  const exit=t===1 ? clamp((inset+view-bounds.bottom)/view) : 0
  const release=view*.25*(1-(1-exit)**3)
  if(release!==lastRelease){
    lastRelease=release
    css(heroFrame,'--release',release+'px')
  }
}

hero?.addEventListener('focusin',event=>{
  if(!event.target.matches(':focus-visible') || hero.offsetHeight<=heroFrame.offsetHeight)return
  const link=event.target.getBoundingClientRect()
  if(link.top<mast.offsetHeight || link.bottom>innerHeight)
    hero.scrollIntoView({block:'start',behavior:'instant'})
})

function choose(index) {
  if(index===selected) return
  const keepFocus = panels[selected]?.contains(document.activeElement)
  selected=index
  panels.forEach((panel,i)=>{
    const active = i===index
    current(panel,active)
    panel.inert=!active
    current(dots[i],active)
    tabs[i].tabIndex=active ? 0 : -1
    tabs[i].setAttribute('aria-selected',String(active))
  })
  figure.setAttribute('aria-label',sheetLabels[index])
  if(keepFocus) tabs[index].focus({preventScroll:true})
}

function goToStage(i,instant=false){
  const y=scrollY+compare.getBoundingClientRect().top+(.26+i)*step
  window.scrollTo({top:y,behavior:instant || !motion.matches?'instant':'smooth'})
}
tabs.forEach((tab,i)=>{
  tab.setAttribute('role','tab')
  tab.setAttribute('aria-controls',panels[i].id)
  panels[i].setAttribute('role','tabpanel')
  panels[i].setAttribute('aria-labelledby',tab.id)
  dots[i].addEventListener('click',()=>goToStage(i))
  tab.addEventListener('click',event=>{
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return
    event.preventDefault()
    goToStage(i)
  })
  tab.addEventListener('keydown',event=>{
    const next={Home:0,End:3,ArrowLeft:(i+3)%4,ArrowRight:(i+1)%4,ArrowUp:(i+2)%4,ArrowDown:(i+2)%4}[event.key]
    if(next===undefined) return
    event.preventDefault()
    goToStage(next,true)
    tabs[next].focus({preventScroll:true})
  })
})
if(compare){
  compare.classList.add('pinned')
  one('.comparison .sv-tabs').setAttribute('role','tablist')
  one('.compare-dots').hidden=false
}

// The paper, type and navigation share one reversible timeline. Each stop
// has a reading interval. No independent timeouts run after scrolling stops.
let lastStage=-1
function compareAt(progress){
  const from=Math.min(3,Math.max(0,Math.floor(progress-.06)))
  const t=from===3 ? 0 : clamp((progress-from-.38)/.68)
  const index=from+Math.round(t)
  const value=motion.matches ? from+t : index
  if(lastStage!==value){
    lastStage=value
    choose(index)
    // The title leads the copy slightly so the entire column never goes blank.
    function reveal(node,offset){
      const fade=smooth((Math.abs(offset)-.2)/.3)
      node.style.opacity=1-fade
      node.style.transform='translate3d(0,'+Math.sign(offset)*fade*20+'px,0)'
    }
    panels.forEach((panel,i)=>{
      const offset=i-value
      panel.style.opacity=Math.abs(offset)<.61 ? 1 : 0
      reveal(headings[i],offset-.1)
      reveal(descriptions[i],offset+.1)
    })
  }
  drawing(value)
}

// White cells mark the minimum. The quieter extension shows the upper limit.
// The review period ends halfway through the second month.
const ranges=[[4,6],[1.5,1.5],[5,8]]
function calendar(value) {
  const index=Math.min(2,Math.floor(value))
  const t=smooth(value-index)
  const [low,high]=ranges[index].map((n,i)=>n+(ranges[Math.min(2,index+1)][i]-n)*t)
  period=Math.round(value)
  periods.forEach((button,i)=>{
    const active=period===i
    if(button.getAttribute('aria-pressed')!==String(active))button.setAttribute('aria-pressed',String(active))
  })
  months.forEach((cell,i)=>{
    css(cell,'--low',clamp(low-i))
    css(cell,'--high',clamp(high-i))
  })
}
periods.forEach((button,i)=>button.addEventListener('click',()=>{
  if(!fixedTime){calendar(i);return}
  window.scrollTo({top:scrollY+schedule.getBoundingClientRect().top+(.18+i)*interval,behavior:'smooth'})
}))

function updateSteps(){
  if(paperTurn)paperTurn.draw()
  const box=compare.getBoundingClientRect()
  compareAt(-box.top/step)
  if(fixedTime){
    const pos=-schedule.getBoundingClientRect().top/interval
    const from=Math.min(2,Math.max(0,Math.floor(pos)))
    calendar(Math.min(2,from+clamp((pos-from-.35)/.65)))
    const entering=clamp((height-turn.getBoundingClientRect().top)/(height+overlap))
    css(turn,'--lift',-overlap*(1-entering)+'px')
  }
}

// A half-plane clipped to the same moving axis as the one-pixel stroke.
// Sticky siblings keep the previous section in place until the turn is over.
function sweep(){
  if(!spinning) return false
  const remaining=turn.getBoundingClientRect().bottom-height
  const t=remaining<=1 ? 1 : clamp(1-remaining/turnLength)
  const angle=Math.PI*(smooth((t-.05)/.78)-1)
  const x=width*(.5-.14*Math.sin(Math.PI*t)**2)
  const y=(height*.54+1)*(smooth(t/.48)-smooth((t-.63)/.37))-1
  const r=Math.hypot(width,height)+4
  const dx=r*Math.cos(angle), dy=r*Math.sin(angle)
  const point=(x,y)=>x+'px '+y+'px'
  mask.style.clipPath=t<=0?'inset(100% 0 0)':t>=1?'none':
    'polygon('+[point(x-dx,y-dy),point(x+dx,y+dy),
      point(x+dx-dy,y+dy+dx),point(x-dx-dy,y-dy+dx)].join(',')+')'
  rule.style.transform='translate3d('+(x-dx)+'px,'+(y-dy)+'px,0) rotate('+angle+'rad)'
  rule.style.opacity=t>0 && t<1 ? 1:0
  footer.style.transform='translateY('+((1-smooth((t-.3)/.68))*height*.16)+'px)'
  return t>.28
}

function draw(){
  frame=0
  if(master)master.draw()
  if(hero)updateHero()
  if(compare)updateSteps()
  if(motion.matches && photo){
    const box=photo.getBoundingClientRect()
    css(photo,'--departure',clamp(1-box.bottom/height))
  }
  const focus=height*.48
  let nearest=0, distance=Infinity
  rows.forEach((row,i)=>{
    const box=row.getBoundingClientRect()
    const delta=Math.abs(box.top+box.height/2-focus)
    if(delta<distance){nearest=i;distance=delta}
  })
  rows.forEach((row,i)=>current(row,i===nearest))
  const leaving=sweep()
  const y=Math.max(0,scrollY)
  if(y!==lastY || !y)mast.classList.toggle('is-rising',y>0 && y<lastY)
  lastY=y
  const sample=mast.offsetHeight/2
  const atTop=element=>{
    const rect=element.getBoundingClientRect()
    return rect.top<=sample && rect.bottom>sample
  }
  const inDark=dark.some(atTop)
  mast.classList.toggle('is-dark',inDark)
  mast.classList.toggle('at-footer', leaving || footer.getBoundingClientRect().top < height*.5 && !spinning)
}

let turnLength=1
function measure(){
  document.body.classList.toggle('motion',motion.matches)
  width=document.documentElement.clientWidth
  height=document.documentElement.clientHeight
  if(master)master.measure()
  if(compare){
    const turnSpace=paperTurn ? paperTurn.extra() : 0
    step=Math.max(1,(compare.offsetHeight-screen.offsetHeight-turnSpace)/3.75)
    fixedTime=motion.matches && height>=580
    schedule.classList.add('timed')
    schedule.classList.toggle('fixed-time',fixedTime)
    if(fixedTime){
      const group=one('.periods').getBoundingClientRect()
      if(group.top-one('.schedule-heading').getBoundingClientRect().bottom<18 ||
        one('.months').getBoundingClientRect().top-group.bottom<18) fixedTime=false
    }
    schedule.classList.toggle('fixed-time',fixedTime)
    turn.classList.toggle('overlap',fixedTime)
    overlap=parseFloat(getComputedStyle(turn).paddingTop) || 0
    interval=(schedule.offsetHeight-timeline.offsetHeight*2-overlap)/2.44
    if(!fixedTime) calendar(period)
  }
  spinning=motion.matches && footer.offsetHeight+36<=height
  turn.classList.toggle('rotating',spinning)
  if(spinning){
    height=mask.offsetHeight
    const stay=Math.min(0,height-source.offsetHeight)
    css(turn,'--stay',stay+'px')
    // Let the last answer settle before the line starts covering the page.
    const readingSpace=parseFloat(getComputedStyle(turn,'::after').marginTop) || 0
    turnLength=Math.max(1,turn.offsetHeight-source.offsetHeight-overlap-readingSpace)
  }else{
    mask.style.clipPath=''
    footer.style.transform=''
  }
  draw()
}
function request(){if(!frame)frame=requestAnimationFrame(draw)}
window.addEventListener('scroll',request,{passive:true})
window.addEventListener('resize',measure)
window.addEventListener('pageshow',measure)
motion.addEventListener('change',measure)
document.fonts?.ready.then(measure)
if('ResizeObserver' in window){
  const observer=new ResizeObserver(measure)
  if(figure)observer.observe(figure)
  observer.observe(source)
  observer.observe(footer)
}
footer.addEventListener('focusin',()=>{
  if(spinning)window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})
})
source.addEventListener('focusin',()=>{
  if(spinning && turn.getBoundingClientRect().bottom<height+turnLength)
    window.scrollBy({top:turn.getBoundingClientRect().bottom-height-turnLength,behavior:'instant'})
})
measure()
function openHash(){
  const index=panels.findIndex(p=>'#'+p.id===location.hash)
  if(index>=0)goToStage(index,true)
}
window.addEventListener('hashchange',openHash)
if(compare && location.hash)window.addEventListener('load',openHash,{once:true})

if(motion.matches && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.remove('waiting')
      observer.unobserve(entry.target)
    }
  },{rootMargin:'0px 0px -6%'})
  for(const el of all('[data-reveal]')){el.classList.add('waiting');observer.observe(el)}
}

const effects = new WeakMap()
function toggleAnswer(item,expand){
  const box=item.querySelector('.answer')
  const before=item.open ? box.getBoundingClientRect().height : 0
  effects.get(item)?.cancel()
  item.classList.toggle('closing',!expand)
  item.open=true
  function finish(){
    item.open=expand
    item.classList.remove('closing')
    effects.delete(item)
    measure()
  }
  if(!motion.matches || !box.animate) {finish();return}
  const animation=box.animate([
    {height:before+'px',opacity:before?1:0},
    {height:(expand?box.scrollHeight:0)+'px',opacity:expand?1:0}
  ],{duration:440,easing:'cubic-bezier(.22,.62,.22,1)'})
  effects.set(item,animation)
  animation.onfinish=finish
}
const items=all('.answers details')
for(const item of items){
  item.querySelector('summary').addEventListener('click',event=>{
    event.preventDefault()
    const expand=!item.open || item.classList.contains('closing')
    if(expand)for(const other of items){
      if(other!==item && other.open && !other.classList.contains('closing'))toggleAnswer(other,false)
    }
    toggleAnswer(item,expand)
  })
}

if(zoom && zoom.showModal){
  for(const link of all('.plates a, .mp-photo a'))link.addEventListener('click',event=>{
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return
    event.preventDefault()
    const image=link.querySelector('img')
    zoom.querySelector('img').src=image.src
    zoom.querySelector('p').textContent=image.alt
    zoom.showModal()
  })
  zoom.addEventListener('click',()=>zoom.close())
}
