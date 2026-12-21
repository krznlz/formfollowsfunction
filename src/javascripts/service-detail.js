const clamp = t => Math.max(0, Math.min(1,t))
function ease(t) {
  t=clamp(t)
  return t*t*(3-2*t)
}
function rise(node, t, distance=32) {
  node.style.opacity=t
  node.style.transform=`translate3d(0,${(1-t)*distance}px,0)`
}
const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const px = n => n+'px'

// A single rotating half-plane, like the home page's facade transition.
// On the first turn the paper tint finishes above the horizontal rule.
// Its ends then contract into the two stops beside the next work item.
function turnPaper({layer,axis,stage}, t, w, h, finish, guide) {
  const turn=ease((t-.05)/.72)
  const angle=Math.PI*(turn-1)
  const x=w*(.5-.15*Math.sin(Math.PI*turn)**2)
  const y=(h*.54+1)*ease(t/.46)-1+(finish-h*.54)*ease((t-.68)/.32)
  const r=Math.hypot(w,h)+4
  const dx=r*Math.cos(angle), dy=r*Math.sin(angle)
  const point=(x,y)=>px(x)+' '+px(y)
  layer.style.clipPath=t<=0?'inset(100% 0 0)':t>=1?'none':
    'polygon('+[point(x-dx,y-dy),point(x+dx,y+dy),
      point(x+dx-dy,y+dy+dx),point(x-dx-dy,y-dy+dx)].join(',')+')'
  axis.style.transform=`translate3d(${x-dx}px,${y-dy}px,0) rotate(${angle}rad)`
  axis.style.visibility=t>0 && t<1?'visible':'hidden'
  if(guide){
    stage.style.backgroundColor='rgb(244 243 236 / '+ease((t-.65)/.35)+')'
    guide.style.visibility=t>=1?'visible':'hidden'
  }
}

export function mountServiceDetail(motion) {
  const body=document.body, mast=one('.mast')
  const hero=one('.mp-hero'), intro=one('.mp-lead-copy'), plate=one('.mp-plan')
  const coverImage=plate.firstElementChild
  const sheetRatio=body.matches('.project,.working')
    ? Number(coverImage.getAttribute('width'))/Number(coverImage.getAttribute('height'))
    : 1
  const conditions=one('.mp-conditions')
  const notes=all('.mp-condition'), photos=all('.mp-photo img')
  const work=one('.mp-work .mp-scroll'), rows=all('.mp-rows li')
  const guide=one('.mp-guide'), scope=one('.mp-work-inner')
  const result=one('.mp-results'), stats=all('.mp-stats > div')
  const targets=all('.mp-sight')
  const deck=one('.mp-stack'), cards=all('.mp-stack article')
  const boundary=one('.mp-boundary .mp-scroll')
  const limitRows=all('.mp-limits > *')
  const sections=[work,boundary].map(node=>({
    node,stage:node.firstElementChild,layer:node.querySelector('.mp-paper'),axis:node.querySelector('.mp-axis')
  }))
  const workLabel=scope.querySelector('.mp-label')
  const emblems=all('.mp-emblem i')
  const items=rows.map(row=>({
    row,small:row.querySelector('.mp-small'),expanded:row.querySelector('.mp-expanded'),
    button:row.querySelector('button')
  }))
  let live=false, w,h,opening, endY,step,first,turn,drift
  const previous = new Map()
  const stepCount=items.length

  function go(index,keyboard){
    const y=work.getBoundingClientRect().top+scrollY+first+(index+.18)*step
    window.scrollTo({top:y,behavior:keyboard?'instant':'smooth'})
  }
  items.forEach(({button},index)=>{
    button.addEventListener('click',()=>go(index,false))
    button.addEventListener('focus',()=>{
      if(button.matches(':focus-visible'))go(index,true)
    })
    button.addEventListener('keydown',e=>{
      const to={ArrowDown:index+1,ArrowUp:index-1,Home:0,End:stepCount-1}[e.key]
      if(to===undefined)return
      e.preventDefault()
      items[Math.min(stepCount-1,Math.max(0,to))].button.focus({preventScroll:true})
    })
  })
  intro.addEventListener('focusin',event=>{
    if(live && event.target.matches(':focus-visible') && plate.getBoundingClientRect().top<event.target.getBoundingClientRect().bottom)
      window.scrollTo({top:0,behavior:'instant'})
  })

  function repel(e) {
    if(!live || e.pointerType==='touch')return
    for(const target of targets){
      // Measure from the stationary layout centre to avoid hover feedback.
      const box=target.offsetParent.getBoundingClientRect()
      const x=box.left+target.offsetLeft+target.offsetWidth/2-e.clientX
      const y=box.top+target.offsetTop+target.offsetHeight/2-e.clientY
      const d=Math.hypot(x,y)
      const push=16*ease((112-d)/85)/Math.max(12,d)
      target.style.translate=px(x*push)+' '+px(y*push)
    }
  }
  result.addEventListener('pointermove',repel)
  result.addEventListener('pointerleave',()=>targets.forEach(target=>target.style.translate=''))

  function measure(){
    w=document.documentElement.clientWidth
    live=motion.matches && innerHeight>=(w<=760?560:500)
    previous.clear()
    body.classList.toggle('mp-live',live)
    if(!live){
      mast.classList.remove('mp-away')
      for(const node of all('.mp-hero [style], .mp-chapter [style], .mp-results [style]'))node.removeAttribute('style')
      for(const {expanded} of items)expanded.removeAttribute('aria-hidden')
      return
    }
    h=sections[0].stage.offsetHeight
    opening=intro.offsetHeight
    hero.style.setProperty('--opening',px(opening))
    // One viewport per item, including a stationary reading interval.
    step=h*1.12
    turn=h*1.22
    first=turn+h*.46
    drift=h*(cards.length-1+.52)
    work.style.setProperty('--travel',px(first+(stepCount-.36)*step))
    boundary.style.setProperty('--deck-space',px(drift-h))
    boundary.style.setProperty('--travel',px(turn+h*1.14))
    conditions.style.setProperty('--tall',px(conditions.offsetHeight))
    // The line meets the first collapsed item without a jump.
    scope.style.setProperty('--count',stepCount)
    scope.style.setProperty('--position',0)
    endY=scope.offsetTop+guide.offsetTop
  }

  function drawHero(travel) {
    const cover=clamp(travel/opening)
    const zoomOut=ease(((travel-opening)/h-.23)/.99)
    // Show the entire technical drawing, including its outer dimension lines.
    const finalWidth=Math.min(.68*h*sheetRatio,.8*w)
    const y=Math.max(0,opening-travel)
    // On short screens let the last lines be read before the image covers them.
    const extra=Math.max(0,opening-h*.82)
    intro.style.transform='translateY('+px(-Math.min(extra,travel)-cover*32)+')'
    intro.style.opacity=1-ease((cover-.38)/.62)
    plate.style.transform='translate3d(0,'+px(y)+',0)'
    coverImage.style.width=px(w+(finalWidth-w)*zoomOut)
    coverImage.style.height=px(h+(finalWidth/sheetRatio-h)*zoomOut)
  }

  function drawConditions(pinned) {
    const nearest=notes.map(note=>note.getBoundingClientRect().top)
    const last=notes.length-1
    let active=0
    nearest.forEach((y,i)=>{if(y<h*.62 || (i===last && pinned<70))active=i})
    notes.forEach((note,i)=>{
      const visible=(.93*h-nearest[i])/(.26*h)
      const progress=i===last?Math.max(visible,1.18-pinned/180):visible
      note.classList.toggle('active',active===i)
      rise(note.firstElementChild.firstElementChild,ease(progress))
      rise(note.firstElementChild.lastElementChild,ease(progress-.16))
    })
    photos.forEach(photo=>{
      const box=photo.parentNode.getBoundingClientRect()
      const p=clamp((h-box.top)/(h+box.height))
      photo.style.transform='translate3d(0,'+(p-.5)*10+'%,0)'
    })
  }

  function drawWork(travel){
    const progress=Math.max(0,(travel-first)/step)
    const index=Math.min(stepCount-1,Math.floor(progress))
    const position=index===stepCount-1?index:index+ease((progress-index-.43)/.57)
    const selected=Math.round(position)
    const reveal=(travel-turn)/(first-turn)
    rise(workLabel,ease(reveal/.66))
    scope.style.setProperty('--position',position)
    guide.style.opacity=1-ease(position-stepCount+2)
    guide.style.setProperty('--stop',ease((reveal-.17)/.54))
    const end=w>1200?33.2:w>980?30:w>760?27:7
    for(const bar of guide.children)bar.style.width=50-(50-end)*ease(reveal/.62)+'%'
    for(const [i,{row,small,expanded,button}] of items.entries()){
      const amount=clamp(1-Math.abs(i-position))
      emblems[i].style.opacity=amount
      emblems[i].style.transform='rotate('+((position-i)*90)+'deg)'
      row.style.setProperty('--open',amount)
      row.classList.toggle('next',i===selected+1)
      if(button.getAttribute('aria-expanded')!==String(i===selected)){
        button.setAttribute('aria-expanded',String(i===selected))
      }
      if(expanded.getAttribute('aria-hidden')!==String(i!==selected)){
        expanded.setAttribute('aria-hidden',String(i!==selected))
      }
      const show=ease((reveal-.22-i*.055)/.53)
      rise(small,show*(1-ease(amount/.44)),16)
      const open=show*ease((amount-.24)/.76)
      const direction=position>i?-1:1
      rise(expanded,open,32*direction)
      rise(expanded.lastElementChild,show*ease((amount-.33)/.67),16*direction)
    }
  }

  function drawResults(p){
    stats.forEach((stat,i)=>{
      const progress=clamp(stats.length*p-i)
      stat.style.setProperty('--fill',progress*100+'%')
      const dark=ease((progress-.39)/.22)
      targets[i].style.opacity=.31+.69*dark
    })
  }

  function drawInputs(travel) {
    const phase=(drift+travel)/h
    cards.forEach((card,i)=>{
      const p=i===0?1:ease((phase-i+.82)/.82)
      card.style.transform='translate3d(0,'+((1-p)*100)+'%,0)'
      const entry=i===0?clamp((.88*h-deck.getBoundingClientRect().top)/(.56*h)):p
      rise(card.querySelector('h3'),ease(entry/.87))
      rise(card.querySelector('p'),ease((entry-.2)/.8))
    })
    const arrival=(travel-turn)/h
    rise(limitRows[0],ease((arrival+.25)/.54),h*.17)
    limitRows.slice(1).forEach((node,i)=>rise(node,ease((arrival-.21-i*.26)/.42)))
  }

  // Skip the distant sections. Always render the last frame when arriving
  // from outside the scroll range (history restore and keyboard jumps).
  function changed(node,value) {
    if(previous.get(node)===value)return false
    previous.set(node,value)
    return true
  }
  function draw(){
    if(!live)return
    const heroBox=hero.getBoundingClientRect()
    const notesBox=conditions.getBoundingClientRect()
    const resultBox=result.getBoundingClientRect()
    const [scopeBox,limitBox]=sections.map(s=>s.node.getBoundingClientRect())
    const y=Math.max(0,-heroBox.top)
    if(changed(hero,Math.min(opening+h*1.3,y)))drawHero(y)
    if(changed(conditions,Math.min(h,notesBox.top)))drawConditions(notesBox.bottom-h)
    const fill=clamp(-resultBox.top/(resultBox.height-h))
    if(changed(result,fill))drawResults(fill)
    const workY=Math.max(0,-scopeBox.top)
    const limitY=Math.max(-drift-h,-limitBox.top)
    if(changed(work,Math.min(first+stepCount*step,workY))){
      drawWork(workY)
      turnPaper(sections[0],clamp(workY/turn),w,h,endY,guide)
    }
    if(changed(boundary,Math.min(turn+h,limitY))){
      drawInputs(limitY)
      turnPaper(sections[1],clamp(limitY/turn),w,h,-2)
    }
    // Keep the text clear on the way down. The common mast returns
    // with an opaque background on upward scrolling and keyboard focus.
    mast.classList.toggle('mp-away',opening-y<106)
  }
  return {draw,measure}
}
