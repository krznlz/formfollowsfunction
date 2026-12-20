import {one,all,motion,ease,clamp,sweep} from './team-shared.js'
import '../stylesheets/selenga.css'

import {track,ruler,introduction} from './project-motion.js'

function mapLayers(section) {
  const art=one('.map-window',section)
  const controls=one('.map-controls',section), keys=all('button',controls)
  const sheets=all('.map-step',section), last=sheets.length-1
  const rule=controls.classList.contains('rule-tabs')?ruler(controls):null
  if(section.dataset.map==='transit')controls.classList.add('reverse-rule')
  const layers=all('[data-layer]',art).map(el=>{
    const [start,end,delay]=el.dataset.layer.split(' ').map(Number)
    return {el,start,end,delay,ink:!!one('.route',el),previous:-1}
  })
  let active=-1
  function show(phase,tail=0) {
    for(const layer of layers){
      const {el,start,end,delay,ink}=layer
      const amount=ease(phase,start-.91+delay,start-.015)*(1-ease(phase,end+.04,end+.84))
      if(amount===layer.previous)continue
      layer.previous=amount
      el.style.opacity=ink?Math.min(1,amount*5):amount
      if(ink) el.style.setProperty('--pending',1-amount)
    }
    const index=Math.max(0,Math.round(phase))
    rule?.draw(index,tail)
    if(index===active) return
    active=index
    sheets.forEach((sheet,i)=>{
      sheet.setAttribute('aria-hidden',String(index!==i))
      keys[i].setAttribute('aria-pressed',String(index===i))
    })
    art.setAttribute('aria-label',one('img',sheets[index]).alt)
  }
  art.hidden=controls.hidden=false
  section.classList.add('registered')
  show(0)
  function bind(go){
    keys.forEach((key,i)=>key.addEventListener('click',()=>go(i)))
  }
  return {section,show,bind,last,measure:()=>rule?.measure(),rest:()=>show(active)}
}

function story(section) {
  const map=mapLayers(section)
  const length=map.last*65, travel=length+38
  const scene=track(section,travel,(t,entry)=>{
    const y=t*travel
    map.show(Math.min(map.last,y/65)-entry,ease(y,length+10,travel))
  },map.rest)
  map.bind(i=>scene.seek(i*65/travel))
  return {...scene,measure(){map.measure();scene.measure()}}
}

// One sticky stage per pair. Reserve space after 04 for the numbered
// ruler to reach the edge and become the axis of the next sheet.
function pairedMaps(section,route=false){
  const [a,b]=all('[data-map]',section).map(mapLayers)
  const axis=one('.plan-axis',section),stage=section.firstElementChild
  const step=route?65:58, end=a.last*step, pivot=end+(route?48:20)
  const start=pivot+123, travel=start+b.last*step+(route?38:18)
  const controls=one('.map-controls',a.section)
  let width,height,previous,drop,run
  function paint(t,entry){
    const y=t*travel
    a.show(Math.min(a.last,y/step)-entry,route?ease(y,end+9,end+30):0)
    b.show(clamp((y-start)/(b.last*step))*b.last,route?ease(y,start+b.last*step+10,travel):0)
    const turn=clamp((y-pivot)/106)
    if(route){
      const position=y-entry*100
      section.style.setProperty('--edge-in',ease(position,-99,-22))
      section.style.setProperty('--carry',run*(1-ease(position,-12,14))+'px')
      section.style.setProperty('--drop',drop*ease(y,end+32,pivot)+'px')
      section.style.setProperty('--return',1-ease(y,start-22,start))
    }
    if(turn===previous)return
    previous=turn
    sweep(b.section,axis,width,height,turn,route)
    a.section.inert=turn>=.5
    b.section.inert=turn<.5
  }
  function rest(){
    a.rest()
    b.rest()
    a.section.inert=b.section.inert=false
    b.section.style.clipPath=b.section.style.pointerEvents=''
  }
  const scene=track(section,travel,paint,rest)
  a.bind(i=>section.classList.contains('tracking')?scene.seek(Math.max(route?14:0,i*step)/travel):a.show(i))
  b.bind(i=>section.classList.contains('tracking')?scene.seek((start+i*step)/travel):b.show(i))
  return {...scene,measure(){
    scene.measure()
    a.measure()
    b.measure()
    if(!section.classList.contains('tracking'))return rest()
    width=stage.clientWidth
    height=stage.clientHeight
    drop=height-controls.offsetTop+1
    const first=controls.firstElementChild
    run=width-first.offsetLeft-first.offsetWidth/2-1
    previous=null
    paint(0,0)
  }}
}


// Resolve the graph against untransformed text boxes. Each level draws its
// stems, then its horizontal branch, then the leads to the following words.
const geometry=new WeakMap()
function connect(graph,index){
  const svg=one('svg',graph), words=all('span',graph)
  const left=graph.getBoundingClientRect().left
  const nodes=words.map(el=>({
    x:Math.round(el.getBoundingClientRect().left-left+el.getBoundingClientRect().width/2), y:el.offsetTop+el.offsetHeight/2,
    top:el.offsetTop-8,bottom:el.offsetTop+el.offsetHeight+8,left:el.offsetLeft-9
  }))
  const signature=JSON.stringify(nodes)
  if(geometry.get(graph)===signature)return
  geometry.set(graph,signature)
  const lines=document.createDocumentFragment()
  function segment(d,delay,duration){
    const path=document.createElementNS(svg.namespaceURI,'path')
    path.setAttribute('pathLength','1')
    path.setAttribute('d',d)
    path.style.setProperty('--when',delay+'s')
    path.style.setProperty('--time',duration+'s')
    lines.append(path)
  }
  function join(above,below,level){
    const a=above.map(i=>nodes[i]), b=below.map(i=>nodes[i])
    const mid=(Math.max(...a.map(n=>n.bottom))+Math.min(...b.map(n=>n.top)))/2
    const when=.35+level*.64
    const pivot=a.length===1?a[0].x:b[0].x
    for(const n of a){
      segment('M'+n.x+' '+n.bottom+'V'+mid,when,.16)
      if(n.x!==pivot)segment('M'+n.x+' '+mid+'H'+pivot,when+.15,.29)
    }
    for(const n of b){
      if(n.x!==pivot)segment('M'+pivot+' '+mid+'H'+n.x,when+.15,.29)
      segment('M'+n.x+' '+mid+'V'+n.top,when+.43,.17)
    }
    below.forEach(i=>words[i].style.setProperty('--when',when+.51+'s'))
  }
  words.forEach((word,i)=>word.style.setProperty('--when',(i*.06)+'s'))
  if(index===0){
    if(nodes[2].top>nodes[0].bottom){
      const mid=(nodes[3].bottom+nodes[4].top)/2
      nodes.slice(0,4).forEach(n=>segment('M'+n.left+' '+n.y+'H4',.32,.16))
      segment('M4 '+nodes[0].y+'V'+mid+'H'+nodes[4].x+'V'+nodes[4].top,.48,.44)
      words[4].style.setProperty('--when','.86s')
    }else join([0,1,2,3],[4],0)
    join([4],[5],1)
    join([5],[6],2)
  }else if(index===3){
    join([0],[1,2,3],0)
    for(let i=1;i<=3;i++)join([i],[i+3],1)
    join([4,5,6],[7],2)
    join([7],[8,9,10],3)
  }else{
    join([0],[1,2],0)
    join([1],[3],1)
    join([2],[4],1)
    if(index===2)segment('M'+nodes[3].x+' '+nodes[3].bottom+'v18H'+nodes[4].x+'V'+nodes[4].bottom,1.76,.56)
  }
  svg.replaceChildren(lines)
}


function research(section){
  const tabs=one('.logic-tabs',section), buttons=all('button',tabs)
  const diagrams=all('.logic-sheet',section)
  const last=buttons.length-1
  const rule=ruler(tabs)
  let current=-1
  function pick(index){
    rule.draw(index)
    if(index===current)return
    current=index
    diagrams.forEach((diagram,i)=>{
      diagram.setAttribute('aria-hidden',String(i!==index))
      buttons[i].setAttribute('aria-selected',String(i===index))
      buttons[i].tabIndex=i===index?0:-1
    })
    connect(one('.logic-graph',diagrams[index]),index)
  }
  tabs.hidden=false
  section.classList.add('interactive')
  pick(0)
  const scene=track(section,(last+1)*88,(t,entry)=>{
    if(entry<.5)section.classList.add('drawing')
    pick(Math.min(last,Math.floor(t*(last+1))))
  },()=>{section.classList.add('drawing');pick(current)})
  const choose=index=>scene.seek((index+.4)/(last+1))
  buttons.forEach((button,i)=>{
    button.addEventListener('click',()=>choose(i))
    button.addEventListener('keydown',e=>{
      const to={ArrowLeft:(i+last)%buttons.length,ArrowRight:(i+1)%buttons.length,Home:0,End:last}[e.key]
      if(to===undefined)return
      e.preventDefault()
      buttons[to].focus({preventScroll:true})
      choose(to)
    })
  })
  const resize=()=>diagrams.forEach((item,i)=>connect(one('.logic-graph',item),i))
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(resize)
    diagrams.forEach(node=>observer.observe(node))
  }
  return {...scene,measure(){resize();rule.measure();scene.measure()}}
}

function shore(section){
  const style=section.style, stage=section.firstElementChild, text=one('p',stage)
  let rise=0
  function paint(t){
    const intro=ease(t,.015,.17), lift=ease(t,.44,.8)
    style.setProperty('--reading',intro)
    style.setProperty('--rise',((1-intro)*42+(1-lift)*rise)+'px')
    style.setProperty('--reveal',ease(t,.52,.79))
    style.setProperty('--slide',(1-ease(t,.48,.89))*95+'%')
    style.setProperty('--labels',ease(t,.74,.91))
  }
  const scene=track(section,180,paint,()=>{})
  return {...scene,measure(){
    scene.measure()
    rise=(stage.offsetHeight-text.offsetHeight)/2-text.offsetTop
  }}
}

function riverfront(){
  const hero=one('.river-open'), bank=one('.bank-pan'), zone=one('.bank-zone')
  const streets=all('.bank',bank), nav=one('.mast-links a')
  function measure(){
    const root=document.documentElement
    const offset=nav.getBoundingClientRect().left
    one('.plan-stage').style.setProperty('--map-left',offset+'px')
    hero.style.setProperty('--hero-height',hero.offsetHeight+'px')
    bank.style.setProperty('--bank-height',bank.offsetHeight+'px')
    zone.classList.toggle('animated',motion.matches && root.clientHeight>=500)
    for(const element of streets)element.style.removeProperty('--crop')
  }
  function draw(h){
    const box=zone.getBoundingClientRect()
    if(box.top>=h||box.bottom<=0)return
    for(const element of streets){
      const r=element.getBoundingClientRect()
      const progress=ease((h-r.top)/Math.min(r.height,h),.015,.96)
      element.style.setProperty('--crop',(1-progress)*100+'%')
    }
    const p=clamp((h-box.top)/(bank.offsetHeight+h*.22))
    bank.style.setProperty('--drive',(p-.5)*68+'px')
    bank.style.setProperty('--walk',(p-.5)*7+'px')
  }
  return {measure,draw}
}

// Only the high-detail copy is clipped. No blur or raster upscaling.
function survey(section){
  const stage=section.firstElementChild
  let frame=0,point
  const clear=()=>{stage.classList.remove('inspecting');cancelAnimationFrame(frame);frame=0}
  const move=()=>{
    frame=0
    const rect=stage.getBoundingClientRect()
    const x=point.clientX-rect.left,y=point.clientY-rect.top
    if(x<0||y<0||x>rect.width||y>rect.height)return clear()
    stage.style.setProperty('--lens-x',x+'px')
    stage.style.setProperty('--lens-y',y+'px')
    stage.classList.add('inspecting')
  }
  stage.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch'||event.target.closest('button,h2')||section.querySelector('button:disabled'))return clear()
    point=event
    if(!frame)frame=requestAnimationFrame(move)
  })
  stage.addEventListener('pointerleave',clear)
  stage.addEventListener('pointercancel',clear)
  window.addEventListener('scroll',clear,{passive:true})
}


function studyIndex(section){
  const links=all('button',section)
  const coords=links.map(link=>[parseFloat(link.style.left),parseFloat(link.style.top)])
  survey(section)
  const svg=one('.study-outline svg',section),path=one('path',svg)
  const sheet=one('.survey-detail',section)
  let ready,starts,time=0
  // Measure in rendered pixels so every vertex coincides with its link,
  // including when the outline becomes taller on a phone.
  function fit(){
    const {width,height}=sheet.viewBox.baseVal
    const scale=Math.max(sheet.clientWidth/width,sheet.clientHeight/height)
    sheet.style.setProperty('--note-size',12/(scale||1)+'px')
    const w=svg.clientWidth,h=svg.clientHeight
    const points=coords.map(([x,y])=>[x*w/100,y*h/100])
    path.setAttribute('d','M'+points.map(pair=>pair.join(' ')).join('L')+'Z')
    let length=0
    const stops=points.map(([x,y],i)=>{
      const start=length
      const [u,v]=points[(i+1)%points.length]
      length+=Math.hypot(x-u,y-v)
      return start
    })
    starts=stops.map(stop=>stop/(length||1))
  }
  function paint(t){
    time=t
    const progress=ease(t,.23,.84)
    section.style.setProperty('--heading-in',ease(t,.02,.16))
    section.style.setProperty('--lift-title',(1-ease(t,.13,.32))*24+'svh')
    section.style.setProperty('--undrawn',1-progress)
    section.style.setProperty('--site-dash',1-ease(t,.14,.89))
    links.forEach((link,i)=>link.style.setProperty('--show',ease(progress,starts[i],starts[i]+.065)))
    if(ready!==(progress===1)){
      ready=progress===1
      section.tabIndex=ready?-1:0
      links.forEach(link=>link.disabled=!ready)
    }
  }
  // Hold the finished index for another half viewport before the card rises.
  const scene=track(section,256,t=>paint(clamp(t*256/202)),()=>paint(1))
  section.addEventListener('focus',()=>{
    if(ready||!section.matches(':focus-visible'))return
    scene.seek(.93,'instant')
    paint(1)
    links[0].focus({preventScroll:true})
  })
  return {...scene,measure(){fit();paint(time);scene.measure()}}
}

function panels(){
  for(const opener of all('[data-open]')){
    const dialog=document.getElementById(opener.dataset.open)
    opener.hidden=false
    opener.addEventListener('click',()=>{
      dialog.showModal()
      dialog.scrollTop=0
    })
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return
      const rect=dialog.getBoundingClientRect()
      if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close()
    })
    dialog.addEventListener('close',()=>opener.focus({preventScroll:true}))
  }
}

export function selengaSteps() {
  if(!one('.petlya-selengi'))return []
  panels()
  return [
    riverfront(),introduction(one('.river-intro')),pairedMaps(one('.route-turn'),true),
    shore(one('.shore')),pairedMaps(one('.plan-turn')),story(one('[data-map=circles]')),
    research(one('.decisions')),studyIndex(one('.study-index'))
  ]
}
