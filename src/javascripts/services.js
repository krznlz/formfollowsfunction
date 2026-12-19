import '../stylesheets/pointer.css'
import '../stylesheets/base.css'
import '../stylesheets/footer.css'
import '../stylesheets/services.css'
import '../stylesheets/service-detail.css'
import './roll.js'
import {planView} from './quarter.js'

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
const dots = all('.compare-dots button')
const tabs = all('.comparison .sv-tabs a')
const drawing = compare && planView(one('.evolution'))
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
const photo = one('.hero-pair figure, .panorama')
let pinned=false, fixedTime=false, spinning=false, height, width, lastY=scrollY, frame=0
let selected=-1, period=0, step=0, interval=0, overlap=0

function choose(index) {
  if(index===selected) return
  const keepFocus = panels[selected]?.contains(document.activeElement)
  selected=index
  panels.forEach((panel,i)=>{
    const active = i===index
    current(panel,active)
    panel.classList.toggle('before', i<index)
    panel.inert=!active && pinned
    current(dots[i],active)
    if(pinned){
      tabs[i].tabIndex=active ? 0 : -1
      tabs[i].setAttribute('aria-selected',String(active))
    }
  })
  screen.classList.toggle('negative',index===2)
  screen.style.backgroundColor=['var(--paper)','white','var(--ink)','var(--paper)'][index]
  const top = panels[index].querySelector('h2').offsetHeight - panels[0].querySelector('h2').offsetHeight
  css(screen,'--extra',Math.max(0,top)+'px')
  if(keepFocus) tabs[index].focus({preventScroll:true})
  const alt=['Мастер-план квартала','Объёмы зданий по контурам плана','Схематичное размещение инженерных сетей','Детализация планов и размерные линии']
  one('.evolution img').alt=alt[index]
}

function goToStage(i,instant=false){
  if(!pinned) return
  const y=scrollY+compare.getBoundingClientRect().top+(.26+i)*step
  window.scrollTo({top:y,behavior:instant?'instant':'smooth'})
}
tabs.forEach((tab,i)=>{
  dots[i].addEventListener('click',()=>goToStage(i))
  tab.addEventListener('click',event=>{
    if(!pinned || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return
    event.preventDefault()
    goToStage(i)
  })
  tab.addEventListener('keydown',event=>{
    if(!pinned) return
    const next={Home:0,End:3,ArrowLeft:(i+3)%4,ArrowRight:(i+1)%4,ArrowUp:(i+2)%4,ArrowDown:(i+2)%4}[event.key]
    if(next===undefined) return
    event.preventDefault()
    goToStage(next,true)
    tabs[next].focus({preventScroll:true})
  })
})
function setTabMode(){
  const nav=one('.comparison .sv-tabs')
  if(pinned) nav.setAttribute('role','tablist')
  else nav.removeAttribute('role')
  one('.compare-dots').hidden=!pinned
  selected=-1
  tabs.forEach((tab,i)=>{
    if(pinned){
      tab.setAttribute('role','tab')
      tab.setAttribute('aria-controls',panels[i].id)
      panels[i].setAttribute('role','tabpanel')
      panels[i].setAttribute('aria-labelledby',tab.id)
    }else{
      for(const attr of ['role','aria-controls','aria-selected','tabindex'])tab.removeAttribute(attr)
      panels[i].removeAttribute('role')
      panels[i].removeAttribute('aria-labelledby')
      panels[i].inert=false
    }
  })
  if(!pinned){
    screen.style.backgroundColor=''
    screen.classList.remove('negative')
    one('.evolution img').alt='Мастер-план квартала'
    drawing(0)
  }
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
  const box=compare.getBoundingClientRect()
  if(pinned){
    const progress=-box.top/step
    const index=Math.max(0,Math.min(3,Math.floor(progress+.25)))
    // Keep an identical pose through the reading part of each stop.
    choose(index)
    const from=Math.min(3,Math.max(0,Math.floor(progress-.05)))
    drawing(Math.min(3,from+smooth((progress-from-.45)/.6)))
  }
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
  const inDark=dark.some(atTop) || (pinned && selected===2 && atTop(screen))
  mast.classList.toggle('is-dark',inDark)
  mast.classList.toggle('at-footer', leaving || footer.getBoundingClientRect().top < height*.5 && !spinning)
}

let turnLength=1
function measure(){
  document.body.classList.toggle('motion',motion.matches)
  width=document.documentElement.clientWidth
  height=document.documentElement.clientHeight
  if(compare){
    pinned=motion.matches && height>=550
    compare.classList.toggle('pinned',pinned)
    if(pinned){
      css(screen,'--extra','0px')
      const grid=one('.compare-grid')
      const bottom=grid.offsetTop+grid.offsetHeight
      if(bottom>screen.clientHeight-12 || panels.some(panel=>{
        const text=panel.querySelector('.compare-description')
        return text.scrollHeight>text.clientHeight+1
      }))pinned=false
    }
    compare.classList.toggle('pinned',pinned)
    setTabMode()
    step=(compare.offsetHeight-screen.offsetHeight)/3.75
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
    turnLength=Math.max(1,turn.offsetHeight-source.offsetHeight-overlap)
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
  for(const link of all('.plates a'))link.addEventListener('click',event=>{
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return
    event.preventDefault()
    const image=link.querySelector('img')
    zoom.querySelector('img').src=image.src
    zoom.querySelector('p').textContent=image.alt
    zoom.showModal()
  })
  zoom.addEventListener('click',()=>zoom.close())
}
