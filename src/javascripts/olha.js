import {one,all,ease,clamp} from './team-shared.js'
import {introduction,track,ruler} from './project-motion.js'
import {createWalk} from './evening-walk.js'
import '../stylesheets/olha.css'

// All axonometries share the same projection. Keep the last sheet behind
// the incoming one so the unchanged streets stay still during a dissolve.
function study(section) {
  const sheets=all('.garden-sheet',section)
  const controls=one('[role=group]',section), keys=all('button',controls)
  const rule=controls.classList.contains('rule-tabs')?ruler(controls):null
  const step=rule?65:76, start=18, end=start+step*(sheets.length-1)
  const travel=end+(rule?82:54)
  let current=0
  section.classList.add('arranged')
  controls.hidden=false
  function select(index){
    sheets.forEach((sheet,i)=>{
      sheet.classList.toggle('previous',i===current && index!==current)
      sheet.setAttribute('aria-hidden',i!==index)
      keys[i].setAttribute('aria-pressed',i===index)
    })
    current=index
  }
  function paint(progress) {
    const y=travel*progress
    const index=Math.max(0,Math.min(sheets.length-1,Math.round((y-start)/step)))
    if(index!==current)select(index)
    if(rule){
      rule.draw(index,ease(y,end+22,end+52))
      controls.style.setProperty('--sink',ease(y,end+44,travel))
    }
  }
  function rest(){
    controls.style.removeProperty('--sink')
    rule?.draw(current)
  }
  const scene=track(section,travel,paint,rest)
  keys.forEach((key,i)=>key.addEventListener('click',()=>scene.seek((start+i*step)/travel)))
  select(0)
  return {...scene,measure(){
    scene.measure()
    rule?.measure()
    rule?.draw(current)
  }}
}

function evening(section) {
  const stage=section.firstElementChild, frame=one('.evening-frame',stage)
  const stills=all('img',frame), notes=all('.evening-copy p',stage)
  const stops=one('.evening-stops',stage), keys=all('button',stops)
  const drawing=createWalk(one('canvas',frame),stills)
  section.classList.add('ready')

  let photo=-1,copy=-1
  function photograph(index) {
    if(photo===index)return
    photo=index
    stills.forEach((img,i)=>{
      img.style.opacity=i===index?1:0
      img.setAttribute('aria-hidden',i!==index)
      keys[i].setAttribute('aria-pressed',i===index)
    })
  }
  function description(t) {
    if(copy===t)return
    copy=t
    notes.forEach((note,i)=>{
      const opacity=i?ease(t,.47,1):1-ease(t,0,.53)
      note.style.opacity=opacity
      note.style.translate='0 '+(i?1:-1)*12*(1-opacity)+'px'
      note.setAttribute('aria-hidden',i!==Math.round(t))
    })
  }

  // Distances in hundredths of the viewport. The shutter closes before
  // the camera moves, and colour returns only once the next view is still.
  const travel=716
  const legs=[[66,106,311,351],[437,477,601,641]]
  let position=-1, destination=0, tick=0, previousTime=0
  function render(y){
    position=y
    const leg=y<legs[1][0]?0:1
    const [out,leave,land,back]=legs[leg]
    const ink=ease(y,out,leave)*(1-ease(y,land,back))
    const turn=ease(y,leave,land)
    photograph(leg+Math.round(turn))
    description(ease(y,524,594))
    drawing.show(leg,turn,ink)
  }
  // Soften wheel notches locally without intercepting the page scroll.
  function follow(time){
    tick=0
    const amount=1-Math.exp(-Math.max(1,time-previousTime)/85)
    previousTime=time
    if(Math.abs(destination-position)<.08)return render(destination)
    render(position+(destination-position)*amount)
    tick=requestAnimationFrame(follow)
  }
  function paint(progress,entry) {
    const rise=1-entry
    const step=5.5*ease(rise,0,.24)*(1-ease(rise,.32,.88))
    stage.style.setProperty('--step',step+'svh')
    destination=progress*travel
    if(position===destination)return
    if(position<0||Math.abs(destination-position)>50||progress===0||progress===1){
      cancelAnimationFrame(tick)
      tick=0
      return render(destination)
    }
    if(!tick){
      previousTime=performance.now()
      tick=requestAnimationFrame(follow)
    }
  }
  function rest() {
    stops.hidden=false
    photograph(Math.max(photo,0))
    description(photo===2?1:0)
    drawing.show(0,0,0)
  }
  const route=track(section,travel,paint,rest,drawing.available?360:Infinity)
  keys.forEach((key,i)=>key.addEventListener('click',()=>{
    photograph(i)
    description(i===2?1:0)
  }))
  return {...route,measure(){
    cancelAnimationFrame(tick)
    tick=0
    position=-1
    stops.hidden=true
    route.measure()
    drawing.resize()
  }}
}

function photographs() {
  const panorama=one('.garden-panorama'), next=one('.page-turn')
  return {
    measure(){},
    draw(h){
      const cover=panorama.getBoundingClientRect()
      if(cover.bottom>0 && cover.top<=h){
        panorama.style.setProperty('--inset',18*ease(cover.top/h,0,1)+'%')
      }
      const top=next.getBoundingClientRect().top
      if(top<h) next.style.setProperty('--arrival',ease(1-top/h,0,.56))
    }
  }
}

export function olhaSteps(){
  if(!one('.olha'))return []
  return [introduction(one('.garden-intro')), ...all('.garden-study').map(study), evening(one('.evening')), photographs()]
}
