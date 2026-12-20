import {one,all,ease} from './team-shared.js'
import {introduction,track,ruler} from './project-motion.js'
import '../stylesheets/dunes.css'

function lift(node,value){
  node.style.opacity=value
  node.style.transform='translateY('+18*(1-value)+'px)'
}

function campus(section) {
  const stage=section.firstElementChild
  const pins=all('.pin',stage), caption=one('figcaption',stage)
  const travel=264
  function paint(progress,entry){
    const y=progress*travel, zoom=ease(y,144,234)
    stage.style.setProperty('--veil',100*ease(entry,0,.8)+'%')
    pins.forEach((pin,i)=>lift(pin,ease(y,8+i*14,32+i*14)))
    lift(caption,ease(y,82,110))
    stage.style.setProperty('--opening',50*(1-zoom)+'%')
    stage.style.setProperty('--zoom',1+.09*(1-zoom))
  }
  return track(section,travel,paint,()=>paint(1,0),360)
}


// Highlight chromatic differences in the supplied model without moving a single route.
// The unfiltered plate remains available on disk and with CSS filters disabled.
function isolate(systems){
  const plate=one('.model .plate')
  const model=one('.model')
  const controls=all('button',systems)
  const spectral=[
    [[0,-6,6,-.26],[7,-7,0,-.18]],
    [[-2,4.7,-2.7,-.22]],
    [[3,-.75,-2.25,-.2]],
    [[-5,0,5,-.35],[-5,5,0,-.06]]
  ]
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.classList.add('palette')
  svg.setAttribute('aria-hidden','true')
  // Purple and blue require two tests so the red fire line stays dim.
  const gate=([r,g,b,bias],name)=>`<feColorMatrix in="SourceGraphic" result="${name}"
    values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  ${r} ${g} ${b} 0 ${bias}"/>`
  svg.innerHTML=spectral.map(([a,b],i)=>
    `<filter id="system-${i}" color-interpolation-filters="sRGB">
     ${gate(a,'base')}${b?gate(b,'mask')+'<feComposite in="base" in2="mask" operator="in"/>':''}
     </filter>`).join('')
  systems.before(svg)
  const channels=spectral.map((_,i)=>{
    const layer=one('img',plate).cloneNode()
    layer.alt=''
    layer.className='channel'
    layer.style.filter='url(#system-'+i+')'
    plate.append(layer)
    return layer
  })
  return index=>{
    model.classList.toggle('isolated',index!==0)
    channels.forEach((img,i)=>img.classList.toggle('visible',i+1===index))
    controls.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
  }
}

// Clip and rotate in screen coordinates. A percentage-only angle would
// separate the radial line from the reveal on a non-square viewport.
function sector(t,aspect){
  if(t===0)return 'inset(100%)'
  if(t===1)return 'none'
  const corners=['100% 100%','0 100%','0 0','100% 0']
  const angle=t*2*Math.PI,x=Math.cos(angle)/aspect,y=Math.sin(angle)
  const scale=50/Math.max(Math.abs(x),Math.abs(y))
  const corner=Math.atan2(1,aspect)
  const angles=[corner,Math.PI-corner,Math.PI+corner,2*Math.PI-corner]
  const points=['50% 50%','100% 50%',...corners.filter((_,i)=>angle>=angles[i])]
  points.push((50+x*scale)+'% '+(50+y*scale)+'%')
  return 'polygon('+points.join(',')+')'
}

function networks(section){
  const stage=section.firstElementChild
  const board=one('.system-board',stage), heading=one('header',board)
  const controls=one('.systems',board),keys=all('button',controls)
  const model=one('.model',board),line=one('.plan-radius',stage)
  const levels=one('.levels',stage),views=all('.level',levels)
  const notes=views.map(view=>one('figcaption',view))
  const frames=all('.level-frame',levels)
  const rule=ruler(controls), select=isolate(controls)
  controls.hidden=false

  // Positions are distances in hundredths of the viewport, including the
  // longer pause on the composite plan before the first branch is isolated.
  const stops=[110,211,288,365,442],travel=1100
  let introHeight=0,axis=0,current=0,aspect=1

  function channels(y){
    let i=0
    while(i<stops.length-1 && y>=stops[i+1])i++
    const last=i===stops.length-1
    const part=last?ease(y,466,501):ease(y,stops[i+1]-35,stops[i+1])
    const index=last?i:i+Math.round(part)
    if(index!==current)select(current=index)
    rule.draw(i,part,i+1)
  }

  function turn(y){
    const retract=ease(y,501,549),spin=ease(y,549,650)
    board.inert=spin>.01
    board.style.visibility=spin===1?'hidden':''
    controls.style.visibility=spin>0?'hidden':''
    controls.style.setProperty('--fold',retract)
    controls.style.translate='0 '+axis*retract+'px'
    levels.inert=spin<.5
    levels.style.clipPath=sector(spin,aspect)
    line.style.transform='rotate('+spin+'turn)'
    line.style.opacity=spin>0&&spin<1?1:0
  }

  function gallery(y){
    const pan=ease(y,735,815),up=ease(y,882,974)
    const cut=ease(y,744,805),garden=ease(y,958,1040)
    const active=up>.5?2:cut>.5?1:0
    views.forEach((view,i)=>view.setAttribute('aria-hidden',i!==active))
    lift(notes[0],ease(y,625,668)*(1-ease(y,742,771)))
    lift(notes[1],ease(y,771,805)*(1-ease(y,892,924)))
    lift(notes[2],ease(y,924,961))

    // One opening slides across the grid. A second, vertical cut follows
    // the slab as the view rises to the covered walk and the winter garden.
    levels.style.setProperty('--pan',pan)
    levels.style.setProperty('--cut',100*(1-cut)+'%')
    levels.style.setProperty('--up',100*up+'%')
    levels.style.setProperty('--snow',100*(1-up)+'%')
    levels.style.setProperty('--garden',100*(1-garden)+'%')
    frames[0].style.visibility=cut===1?'hidden':''
    frames[1].style.opacity=1-ease(up,.05,.79)
    const depth=[ease(y,610,815),ease(y,740,975),ease(y,880,1100),ease(y,950,1100)]
    frames.forEach((frame,i)=>frame.style.setProperty('--shift',3.6*(1-2*depth[i])+'%'))
  }

  function paint(progress,entry){
    const y=progress*travel,expand=ease(y,17,93)
    board.style.setProperty('--intro',introHeight*(1-expand)+'px')
    heading.style.opacity=1-ease(expand,0,.86)
    model.style.clipPath='inset(0 '+ease(entry,.08,.72)*30+'%)'
    channels(y)
    turn(y)
    gallery(y)
  }

  function rest(){
    board.inert=levels.inert=false
    views.forEach(view=>view.removeAttribute('aria-hidden'))
    for(const node of [board,heading,controls,model,line,levels,...frames,...notes])node.removeAttribute('style')
  }

  const scene=track(section,travel,paint,rest,360)
  keys.forEach((key,i)=>key.addEventListener('click',()=>{
    if(section.classList.contains('tracking'))scene.seek((stops[i]+10)/travel)
    else {
      select(current=i)
      rule.draw(i)
    }
  }))
  return {...scene,measure(){
    scene.measure()
    rule.measure()
    rule.draw(current)
    introHeight=heading.offsetHeight
    aspect=stage.clientWidth/stage.clientHeight
    axis=stage.clientHeight/2-controls.offsetTop-controls.offsetHeight
    const link=one('.mast-links a')
    if(link.offsetWidth)levels.style.setProperty('--origin',link.getBoundingClientRect().left+'px')
    else levels.style.removeProperty('--origin')
  }}
}

export function dunesSteps(){
  const intro=one('.network-intro')
  if(!intro)return []
  const hero=intro.firstElementChild,next=one('.page-turn')
  const cover=introduction(intro)
  return [cover,campus(one('.campus')),networks(one('.network')),{
    measure(){hero.style.setProperty('--hero-height',hero.offsetHeight+'px')},
    draw(h){
      const top=next.getBoundingClientRect().top
      if(top<h)next.style.setProperty('--arrival',ease(1-top/h,0,.56))
    }
  }]
}
