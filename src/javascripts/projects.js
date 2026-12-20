import {one, all, motion, clamp, ease, turns, measureTurns, drawTurn, observeReveals} from './team-shared.js'
import '../stylesheets/projects.css'
import {selengaSteps} from './selenga.js'

const mast=one('.mast')
const end=turns[0]
const contact=one('.fz-contact')
const shelf=one('.shelf')
const leadImage=one('.corner-image,.river-picture,.pipe-hero,.album-main')
const panorama=one('.panorama')
let measureFilter
const reveals=observeReveals(all('[data-rise]'))
const steps=selengaSteps()
const photos=all('.tile-shot')
const root=document.documentElement
let last=0, frame=0, measuring=false
const css=(node,prop,value)=>node.style.setProperty('--'+prop,value)

function series(node,inner,items,controls,show,distance) {
  let prev=-1
  const visit=index=>{
    if (prev!==index) {
      show(index,prev)
      prev=index
    }
  }
  const enabled=()=>node.classList.contains('pinned')
  const draw=()=>{
    if(!enabled()) return
    const box=node.getBoundingClientRect()
    const t=clamp(-box.top/Math.max(1,box.height-inner.offsetHeight))
    visit(Math.round(t*(items.length-1)))
  }
  const measure=()=>{
    const animated=motion.matches && root.clientHeight>=530
    node.classList.toggle('pinned',animated)
    controls.hidden=!animated
    if (animated) {
      css(node,'length',(100+distance*(items.length-1))+'svh')
      if(inner.offsetHeight>root.clientHeight+1 || inner.offsetHeight<root.clientHeight*.92){
        node.classList.remove('pinned')
        controls.hidden=true
      }
    }
    if(!enabled()) {
      for(const it of items) {
        it.removeAttribute('aria-hidden')
        one('.plate',it).removeAttribute('tabindex')
      }
      prev=-1
    } else if(prev<0) visit(0)
  }
  for(const [i,button] of all('button',controls).entries()){
    button.addEventListener('click',()=>{
      if(!enabled())return
      const box=node.getBoundingClientRect()
      const target=scrollY+box.top+(box.height-inner.offsetHeight)*i/(items.length-1)
      window.scrollTo({top:target,behavior:'instant'})
      visit(i)
    })
  }
  steps.push({measure,draw})
}

if(shelf) {
  const tiles=all('.tile')
  const tools=one('.tools')
  const filters=all('[data-filter]')
  const view=one('.view')
  let kind='all', rows=false
  const rule=one('.index-rule')
  const routes=tiles.filter(tile=>!tile.hasAttribute('data-preview')).map(tile=>tile.getAttribute('href'))
  // Keep the link valid for keyboard navigation, middle clicks and new tabs.
  function randomize(tile) {
    tile.setAttribute('href',routes[Math.floor(Math.random()*routes.length)])
  }
  for(const tile of all('[data-preview]',shelf)) {
    randomize(tile)
    tile.addEventListener('pointerdown',()=>randomize(tile))
    tile.addEventListener('keydown',e=>{ if(e.key==='Enter') randomize(tile) })
  }
  measureFilter=()=>{
    const active=filters.find(button=>button.dataset.filter===kind)
    rule.style.width=(active.offsetLeft+active.offsetWidth/2)+'px'
    rule.style.top=(active.offsetTop+active.offsetHeight-1)+'px'
  }
  let visible=[]
  function highlight(tile) {
    const i=visible.indexOf(tile)
    const partner=i%2 ? i-1 : i+1
    visible.forEach((card,j)=>{
      card.classList.toggle('muted',i>=0 && j!==i && (rows || (root.clientWidth>760 && j===partner)))
    })
  }
  for (const tile of tiles) {
    tile.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') highlight(tile) })
    tile.addEventListener('pointerleave',()=>highlight(null))
    tile.addEventListener('focus',()=>{ if(tile.matches(':focus-visible')) highlight(tile) })
    tile.addEventListener('blur',()=>highlight(null))
  }
  function display(update) {
    highlight(null)
    visible=[]
    let count=0
    for(const tile of tiles) {
      const match=kind==='all'||tile.dataset.kind.split(' ').includes(kind)
      tile.hidden=!match
      if(match) {
        tile.dataset.slot=count++%8
        visible.push(tile)
        if(update) tile.classList.remove('waiting')
        if(tile.dataset.arch) {
          const pair=all('.tile-shot img',tile)
          pair[0].src=kind==='disk'?tile.dataset.arch:pair[0].dataset.base
          pair[1].src=kind==='disk'?tile.dataset.archAlt:pair[1].dataset.base
        }
      }
    }
    shelf.classList.toggle('rows',rows)
    shelf.classList.toggle('solo',count===1)
    measureFilter()
    filters.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===kind)))
    view.setAttribute('aria-pressed',String(rows))
    view.setAttribute('aria-label',rows?'Показывать плиткой':'Показывать списком')
    one('span',view).textContent=rows?'Плиткой':'Списком'
    if(update){
      const params=new URLSearchParams(location.search)
      if(kind==='all') params.delete('section')
      else params.set('section',kind)
      if(rows) params.set('view','list')
      else params.delete('view')
      const url=location.pathname+(params.size?'?'+params:'')+location.hash
      try {history.replaceState(history.state,'',url)} catch {}
      if(motion.matches && shelf.animate) shelf.animate([{opacity:.32,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:480,easing:'cubic-bezier(.22,.62,.22,1)'})
      requestMeasure()
    }
  }
  for(const img of all('[data-arch] img')) img.dataset.base=img.getAttribute('src')
  const download=one('.download')
  let timer
  download.addEventListener('click',()=>{
    download.classList.add('unpacked')
    clearTimeout(timer)
    timer=setTimeout(()=>download.classList.remove('unpacked'),1050)
  })
  const params=new URLSearchParams(location.search)
  if(filters.some(b=>b.dataset.filter===params.get('section'))) kind=params.get('section')
  rows=params.get('view')==='list'
  tools.hidden=false
  display(false)
  filters.forEach(b=>b.addEventListener('click',()=>{
    kind=b.dataset.filter
    display(true)
  }))
  view.addEventListener('click',()=>{
    rows=!rows
    display(true)
  })
}

for(const track of all('[data-series]')) {
  const plates=all('.step',track)
  const controls=one('.step-controls',track)
  const buttons=all('button',controls)
  const shots=plates.map(plate=>one('.plate',plate))
  for(const shot of shots) {
    const image=one('img',shot)
    css(shot,'ratio',image.getAttribute('width')/image.getAttribute('height'))
  }
  series(track,one('.sequence-inner',track),plates,controls,(index,prev)=>{
    plates.forEach((plate,i)=>{
      plate.classList.toggle('active',i===index)
      plate.classList.toggle('prior',i===prev)
      plate.setAttribute('aria-hidden',String(i!==index))
      shots[i].tabIndex=i===index?0:-1
      buttons[i].setAttribute('aria-pressed',String(i===index))
    })
  },58)
}

// Highlight chromatic differences in the supplied model without moving a single route.
// The unfiltered plate remains available on disk and with CSS filters disabled.
const systems=one('.systems')
if(systems && CSS.supports('filter','url("#layer")')) {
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
  const choose=channel=>{
    model.classList.toggle('isolated',channel!=='all')
    channels.forEach((img,i)=>img.classList.toggle('visible',String(i)===channel))
    controls.forEach(button=>button.setAttribute('aria-pressed',String(channel===button.dataset.channel)))
  }
  systems.hidden=false
  controls.forEach(button=>button.addEventListener('click',()=>choose(button.dataset.channel)))
}

const viewer=one('.viewer')
if(viewer.showModal) {
  const table=one('.light-table',viewer)
  const magnify=one('.magnify',viewer)
  function magnification(enabled) {
    viewer.classList.toggle('enlarged',enabled)
    magnify.setAttribute('aria-pressed',String(enabled))
    magnify.setAttribute('aria-label',enabled?'Уменьшить':'Увеличить вдвое')
    if(viewer.open){
      viewer.scrollLeft=(viewer.scrollWidth-viewer.clientWidth)/2
      viewer.scrollTop=(viewer.scrollHeight-viewer.clientHeight)/2
    }
  }
  magnify.addEventListener('click',()=>magnification(!viewer.classList.contains('enlarged')))
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-zoom]')
    if(!button)return
    const img=one('img',button)
    const w=Number(img.getAttribute('width')),h=Number(img.getAttribute('height'))
    table.classList.toggle('numbered',button.classList.contains('numbered'))
    css(table,'vw',78*w/h+'svh')
    table.replaceChildren(...[...button.children].map(element=>element.cloneNode(true)))
    table.classList.toggle('model',!!button.closest('.model'))
    table.classList.toggle('isolated',!!button.closest('.isolated'))
    const principle=button.closest('.node-principle')
    viewer.classList.toggle('principle-view',!!principle)
    if(principle){
      const info=document.createElement('figure')
      info.className='principle-info'
      info.append(one('figcaption',principle).cloneNode(true))
      viewer.append(info)
    }
    one('p',viewer).textContent=img.alt
    magnification(false)
    viewer.showModal()
    css(table,'expanded',2*table.getBoundingClientRect().width+'px')
  })
  viewer.addEventListener('click',e=>{
    if(e.target.closest('.dismiss')||e.target===viewer) viewer.close()
    else if(table.contains(e.target)) magnify.click()
  })
  viewer.addEventListener('close',()=>{
    table.replaceChildren()
    one('.principle-info',viewer)?.remove()
  })
}
for(const a of all('.jump,.fc-mark')) a.addEventListener('click',e=>{
  if(e.ctrlKey||e.shiftKey||e.metaKey||!motion.matches) return
  const target=document.getElementById(a.hash.slice(1))
  if(!target) return
  e.preventDefault()
  target.tabIndex=-1
  target.focus({preventScroll:true})
  target.scrollIntoView({behavior:'smooth'})
})

// The catalogue, binding and footer share one scroll position. Measurements
// come from the rendered grid so filtering and the list view use the same path.
function portfolioMotion(turn) {
  const catalogue=one('.collection')
  const {root:track,source:paper}=turn
  const strip=one('.folio-strip')
  const button=one('.download')
  const needle=one('.folio-needle')
  const counter=one('.folio-count')
  const total=one('span',counter)
  const leaves=all('.folio-leaf').map(leaf=>({
    leaf, art:one('.folio-art',leaf), index:one('.folio-index',leaf)
  }))
  const arrival=1.42, scanStart=arrival+.14, scanEnd=scanStart+1.48
  const packed=scanEnd+.56, readyEnd=packed+.88
  let h, width, scanWidth, buttonWidth, buttonHeight, folderX, lastPosition, previousCount
  const space=()=>track.getBoundingClientRect().top

  const measure=()=>{
    turn.enabled=turn.enabled && turn.h>540 && paper.scrollHeight<=turn.h+1
    track.classList.toggle('turning',turn.enabled)
    catalogue.classList.toggle('held',turn.enabled)
    lastPosition=previousCount=null
    if(!turn.enabled) {
      // Reset all inline transforms if motion is disabled or the content no longer fits.
      for(const item of [paper,track,catalogue,button,needle,counter,turn.panel,turn.content,turn.line])
        item.removeAttribute('style')
      leaves.forEach(({art,index})=>{art.removeAttribute('style');index.removeAttribute('style')})
      button.classList.remove('ready')
      return
    }
    h=turn.h
    const height=catalogue.getBoundingClientRect().height
    css(catalogue,'hold',Math.min(0,h-height)+'px')
    // Round the full scroll endpoint so the rotated panel finishes flush.
    const bottom=Math.round(height+h*readyEnd+turn.distance)
    css(track,'travel',(bottom-height-h)+'px')
    width=strip.offsetWidth
    buttonWidth=button.offsetWidth
    buttonHeight=button.offsetHeight
    const folder=one('.folder',button)
    folderX=folder.getBoundingClientRect().left-strip.getBoundingClientRect().left+folder.clientWidth/2
    for(const entry of leaves) {
      entry.w=entry.art.offsetWidth
      entry.h=entry.art.offsetHeight
      entry.right=entry.leaf.offsetLeft+entry.w
    }
    scanWidth=leaves[leaves.length-1].right
  }

  function draw() {
    if(!turn.enabled)return
    const top=space()
    const position=Math.min(packed,Math.max(0,1-top/h))
    if(position===lastPosition)return
    lastPosition=position
    const rise=ease(position,0,arrival)
    const scan=clamp((position-scanStart)/(scanEnd-scanStart))
    const fold=clamp((position-scanEnd)/(packed-scanEnd))
    const close=ease(fold,.18,.86)
    const reveal=ease(fold,.58,1)
    // The paper moves more slowly than the page until its top edge is pinned.
    css(paper,'rise',((1-rise)*h-Math.min(h,Math.max(0,top)))+'px')
    css(paper,'head-y',((1-rise)*.05+close*.105)*h+'px')
    // Pause at the last cover while the count still reads 11 / 11.
    const x=scanWidth*(.62*scan+.38*ease(scan))+(width-scanWidth)*ease(fold,.23,.55)
    const spine=width-buttonWidth
    const left=spine*ease(fold,0,.62)
    const thickness=1+(buttonHeight-1)*ease(fold,.32,.88)
    css(paper,'bar',`translate3d(${left-spine}px,0,0) scale(${(x-left)/buttonWidth},${thickness/buttonHeight})`)
    css(paper,'label-opacity',reveal)
    css(paper,'label-shift',(1-reveal)*8+'px')
    button.classList.toggle('ready',reveal>.75)
    needle.style.transform=`translate3d(${x}px,0,0) scaleY(${1-close})`
    needle.style.opacity=1-close
    counter.style.opacity=1-ease(fold,.09,.24)
    let count=0
    for(const {art,index,w,h:height,right} of leaves) {
      const passed=Math.max(0,x-right)
      if(x>=right-.5)count++
      // A narrow exposed edge keeps each sheet visible in the moving stack.
      const fan=passed/width
      const shift=passed-fan*Math.min(66,width*.092)
      const dx=shift+(folderX-right-shift)*close
      const dy=-fan*height*.22*(1-close)+14*close
      const scale=1-close*.95
      art.style.transform=`translate3d(${dx}px,${dy}px,0) scale(${scale})`
      art.style.opacity=1-ease(fold,.52,.79)
      index.style.opacity=1-ease(x,right-w*.68,right)
    }
    if(previousCount!==count) {
      previousCount=count
      total.textContent=String(count).padStart(2,'0')
    }
  }
  // Keyboard navigation can go straight to the completed download button.
  button.addEventListener('focus',()=>{
    if(!turn.enabled || !button.matches(':focus-visible'))return
    const p=1-space()/h
    if(p<packed || p>readyEnd) window.scrollBy({top:(packed+.24-p)*h,behavior:'instant'})
  })
  catalogue.addEventListener('focusin',event=>{
    if(!turn.enabled || !event.target.matches(':focus-visible') || space()>=h)return
    const restore=space()-h
    const target=event.target.getBoundingClientRect()
    window.scrollBy({top:restore+Math.min(0,target.top-90),behavior:'instant'})
  })
  return {measure,draw}
}
const binding=shelf ? portfolioMotion(end) : null

function draw() {
  frame=0
  const y=Math.max(scrollY,0),h=root.clientHeight
  const atEnd=end?.enabled
    ? (binding ? end.root.getBoundingClientRect().top<h*.35 : end.root.getBoundingClientRect().bottom<h*1.52)
    : contact.getBoundingClientRect().top<h*.46
  mast.classList.toggle('at-footer',atEnd && !mast.contains(document.activeElement))
  if(y!==last || !y) mast.classList.toggle('is-rising',y>0 && y<last)
  mast.classList.toggle('away',y>60)
  last=y
  if(!motion.matches)return
  steps.forEach(s=>s.draw(h))
  if(leadImage && y<2*h) {
    const t=clamp(y/h)
    css(leadImage.parentElement,'spin',185*t+'deg')
    css(leadImage.parentElement,'traverse',.16+.84*ease(t,0,.7))
    css(leadImage,'drift',(-3+6*t)+'%')
  }
  if(panorama) css(panorama,'inset',18*ease(panorama.getBoundingClientRect().top/h,.14,1)+'%')
  for(const photo of photos){
    const box=photo.getBoundingClientRect()
    if(box.width && box.top<h && box.bottom>0)css(photo,'float',((h-box.top)/(h+box.height)-.5)*4.7+'%')
  }
  binding?.draw()
  if(end) drawTurn(end)
}
function measure() {
  measuring=false
  measureFilter?.()
  for(const step of steps) step.measure()
  if(!motion.matches) {
    for(const el of [leadImage,leadImage?.parentElement,panorama,...photos]) el?.removeAttribute('style')
  }
  measureTurns()
  binding?.measure()
  reveals()
  draw()
}
function requestMeasure() {
  if(measuring) return
  measuring=true
  requestAnimationFrame(measure)
}
one('.following a')?.addEventListener('focus',e=>{
  if(end?.enabled && end.previous>0 && e.target.matches(':focus-visible'))
    window.scrollBy({top:end.root.getBoundingClientRect().bottom-end.h-end.distance,behavior:'instant'})
})
window.addEventListener('scroll',()=>{if(!frame) frame=requestAnimationFrame(draw)},{passive:true})
window.addEventListener('resize',requestMeasure)
window.addEventListener('pageshow',requestMeasure)
motion.addEventListener('change',requestMeasure)
document.fonts?.ready.then(requestMeasure)
measure()
