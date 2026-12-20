import {one,all,motion,ease,clamp} from './team-shared.js'

// Reserve an extra screen behind each incoming panel. This last screen
// holds the completed drawing and does not advance its animation.
export function track(section,travel,paint,rest,minHeight=500){
  const stage=section.firstElementChild
  const cover=section.classList.contains('cover-next')
  let distance=0
  section.style.setProperty('--travel',travel+'svh')
  const measure=()=>{
    const h=document.documentElement.clientHeight
    const enabled=motion.matches && h>=minHeight
    section.classList.toggle('tracking',enabled)
    const height=stage.offsetHeight
    distance=enabled && height<=h+1 ? section.offsetHeight-height*(cover?2:1) : 0
    if(distance<=0){
      distance=0
      section.classList.remove('tracking','in-view')
      rest()
    }
  }
  const draw=h=>{
    if(!distance)return
    const box=section.getBoundingClientRect()
    const visible=box.top<h && box.bottom>0
    section.classList.toggle('in-view',visible)
    if(visible)paint(clamp(-box.top/distance),Math.max(0,box.top/h))
  }
  function seek(t,behavior='smooth') {
    if(!distance) return paint(t,0)
    window.scrollTo({top:scrollY+section.getBoundingClientRect().top+distance*t,behavior})
  }
  return {draw,measure,seek}
}

// Actual type widths determine the stops, including the reversed transport row.
export function ruler(root){
  const buttons=all('button',root)
  let stops=[],previous
  function measure(){
    const width=root.clientWidth
    stops=buttons.map(button=>(button.offsetLeft+button.offsetWidth*.5)/(width||1))
    previous=null
  }
  function draw(index,tail=0,next){
    const target=stops[index]??0
    const end=stops[next]??(root.classList.contains('reverse-rule')?0:1)
    const stop=target+tail*(end-target)
    if(stop===previous)return
    previous=stop
    root.style.setProperty('--position',(stop*100)+'%')
  }
  return {measure,draw}
}

// Keep the cover readable until its baseline completes. The ruler sweeps
// across both columns and retracts to the first dimension mark.
export function introduction(section){
  const hero=section.firstElementChild,facts=one('.river-facts',section)
  const detail=one('.river-detail',section),line=one('dl',facts)
  const marks=all('dt',line)
  let stops=[],height,arrival,excess,enabled
  function measure(){
    section.classList.remove('stacked')
    const h=document.documentElement.clientHeight
    height=facts.offsetHeight
    enabled=motion.matches && h>=500 && Math.max(height,detail?.offsetHeight||0)<=h+1
    section.classList.toggle('stacked',enabled)
    const width=facts.clientWidth
    const left=facts.getBoundingClientRect().left
    stops=marks.map(label=>{
      const box=label.getBoundingClientRect()
      return (box.left+box.width/2-left)/width
    })
    line.style.setProperty('--span',width+'px')
    excess=hero.offsetHeight-height
    arrival=height+parseFloat(getComputedStyle(facts).marginTop)
    if(!enabled)rule(1)
  }
  function rule(progress){
    const head=ease(progress,0,.91)
    line.style.setProperty('--head',(1-head)*100+'%')
    line.style.setProperty('--tail',stops[0]*ease(progress,.47,1)*100+'%')
    marks.forEach((label,i)=>{
      const x=stops[i]
      label.parentElement.style.setProperty('--mark',ease(head,x,Math.min(x+.095,1)))
    })
  }
  function draw(){
    if(!enabled)return
    const bounds=section.getBoundingClientRect()
    if(bounds.bottom<0 || bounds.top>height)return
    const y=-bounds.top-excess
    const rest=Math.max(0,arrival-y)
    const top=height*(1-ease(y,.59*height,arrival))
    facts.style.setProperty('--slip',(top-rest)+'px')
    rule(ease(y,arrival-.66*height,arrival+.08*height))
    const cover=2*height-bounds.bottom
    detail?.style.setProperty('--depth',(-4.8+9.6*ease(cover/height,-1.38,1))+'%')
  }
  return {measure,draw}
}
