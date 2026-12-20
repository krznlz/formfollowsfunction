import {one,all,motion,ease} from './team-shared.js'
import '../stylesheets/selenga.css'

// Scroll position is the only clock for the geometry. A layer entering on beat n
// finishes drawing at n and can stay on the plan through any number of beats.
function story(section) {
  const stage=one('.map-stage',section), art=one('.map-window',stage)
  const controls=one('.map-controls',stage), keys=all('button',controls)
  const sheets=all('.map-step',stage), last=sheets.length-1
  const layers=all('[data-layer]',art).map(el=>{
    const [start,end,delay]=el.dataset.layer.split(' ').map(Number)
    return {el,start,end,delay,ink:!!one('.route',el),previous:-1}
  })
  let active=-1, distance=0
  function show(phase) {
    for(const layer of layers){
      const {el,start,end,delay,ink}=layer
      const amount=ease(phase,start-.91+delay,start-.015)*(1-ease(phase,end+.04,end+.84))
      if(amount===layer.previous)continue
      layer.previous=amount
      el.style.opacity=ink?Math.min(1,amount*5):amount
      if(ink) el.style.setProperty('--pending',1-amount)
    }
    const index=Math.max(0,Math.round(phase))
    if(index===active) return
    active=index
    sheets.forEach((sheet,i)=>{
      sheet.setAttribute('aria-hidden',String(index!==i))
      keys[i].setAttribute('aria-pressed',String(index===i))
    })
    art.setAttribute('aria-label',one('.plate',sheets[index]).getAttribute('aria-label'))
  }
  art.addEventListener('click',()=>one('.plate',sheets[active]).click())
  const principle=one('.node-principle',stage)
  if(principle){
    const link=one('button',principle)
    link.hidden=false
    link.addEventListener('click',()=>one('.plate',principle).click())
  }
  art.hidden=controls.hidden=false
  section.classList.add('registered')
  keys.forEach((key,i)=>key.addEventListener('click',()=>{
    if(!distance) return show(i)
    const top=scrollY+section.getBoundingClientRect().top+distance*i/last
    window.scrollTo({top,behavior:'smooth'})
  }))
  const draw=h=>{
    if(!distance)return
    const box=section.getBoundingClientRect()
    const visible=box.top<h && box.bottom>0
    section.classList.toggle('in-view',visible)
    if(!visible)return
    show(box.top>0 ? -box.top/h : Math.min(last,-box.top*last/distance))
  }
  const measure=()=>{
    const h=document.documentElement.clientHeight
    const pinned=motion.matches && h>=500
    section.classList.toggle('tracking',pinned)
    distance=0
    if(pinned && stage.offsetHeight<=h+1) distance=section.offsetHeight-stage.offsetHeight
    else section.classList.remove('tracking')
    if(!distance) section.classList.remove('in-view')
    show(Math.max(0,active))
  }
  section.style.setProperty('--travel',last*52+'svh')
  return {draw,measure}
}

// The words are live HTML. Branches join the edges of the actual lines of
// type, so the diagram also works when the font loads late or a label wraps.
function connect(graph,index){
  const svg=one('svg',graph)
  const box=graph.getBoundingClientRect()
  if(!box.width)return
  const nodes=all('span',graph).map(el=>{
    const r=el.getBoundingClientRect()
    return {x:r.left-box.left+r.width/2,top:r.top-box.top-8,bottom:r.bottom-box.top+8,left:r.left-box.left-9,y:r.top-box.top+r.height/2}
  })
  const paths=[]
  function join(above,below){
    const a=above.map(i=>nodes[i]), b=below.map(i=>nodes[i])
    const mid=(Math.max(...a.map(n=>n.bottom))+Math.min(...b.map(n=>n.top)))/2
    const xs=[...a,...b].map(n=>n.x)
    paths.push(a.map(n=>'M'+n.x+' '+n.bottom+'V'+mid).join('')+
      'M'+Math.min(...xs)+' '+mid+'H'+Math.max(...xs)+
      b.map(n=>'M'+n.x+' '+mid+'V'+n.top).join(''))
  }
  if(index===0){
    if(nodes[2].top>nodes[0].bottom){
      const terms=nodes.slice(0,4)
      const mid=(nodes[3].bottom+nodes[4].top)/2
      paths.push(terms.map(n=>'M'+n.left+' '+n.y+'H4').join('')+
        'M4 '+nodes[0].y+'V'+mid+'H'+nodes[4].x+'V'+nodes[4].top)
    }else join([0,1,2,3],[4])
    join([4],[5])
    join([5],[6])
  }else if(index===3){
    join([0],[1,2,3])
    for(let i=1;i<=3;i++)join([i],[i+3])
    join([4,5,6],[7])
    join([7],[8,9,10])
  }else{
    join([0],[1,2])
    join([1],[3])
    join([2],[4])
    if(index===2)paths.push('M'+nodes[3].x+' '+nodes[3].bottom+'v18H'+nodes[4].x+'V'+nodes[4].bottom)
  }
  const d=paths.join('')
  if(one('path',svg)?.getAttribute('d')===d)return
  const path=document.createElementNS(svg.namespaceURI,'path')
  path.setAttribute('pathLength','1')
  path.setAttribute('d',d)
  svg.replaceChildren(path)
}

function research(section){
  const tabs=one('.logic-tabs',section), buttons=all('button',tabs)
  const diagrams=all('.logic-sheet',section)
  let current=0
  const measure=()=>connect(one('.logic-graph',diagrams[current]),current)
  function pick(index){
    current=index
    diagrams.forEach((diagram,i)=>{
      diagram.hidden=i!==index
      buttons[i].setAttribute('aria-pressed',String(i===index))
    })
    measure()
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>pick(i)))
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return
      section.classList.add('reading')
      observer.disconnect()
    })
    observer.observe(one('.logic-sheets',section))
  }else section.classList.add('reading')
  tabs.hidden=false
  pick(0)
  const nav=one('.study-nav',section), select=one('select',nav)
  const plates=all('.study-sheets>.image',section)
  const key=one('.icon-key',section)
  const choose=index=>{
    select.selectedIndex=index
    plates.forEach((item,i)=>item.hidden=i!==index)
    key.hidden=!/^p09a-4[2-8]$/.test(select.value)
    one('output',nav).textContent=(index+1)+' / '+plates.length
  }
  nav.hidden=false
  choose(0)
  select.addEventListener('change',()=>choose(select.selectedIndex))
  all('button',nav).forEach((button,i)=>button.addEventListener('click',()=>{
    choose((select.selectedIndex+(i?1:-1)+plates.length)%plates.length)
  }))
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(measure)
    diagrams.forEach(node=>observer.observe(node))
  }
  return {measure,draw(){}}
}

export function selengaSteps() {
  const scenes=all('[data-map]').map(story)
  const section=one('.decisions')
  if(section)scenes.push(research(section))
  return scenes
}
