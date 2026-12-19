// Polar wipe. The polygon and its leading hairline share the same true edge
// intersection at any aspect ratio, including when the ray passes a corner.
const clamp01 = n => Math.min(1, Math.max(0, n))
const ease = t => t*t*(3-2*t)
const between = (t,a,b) => ease(clamp01((t-a)/(b-a)))
function radialFrame(w,h,t) {
  const x=w/2, y=h/2
  const p=clamp01((t-.135)/.755)
  const angle=2*Math.PI*(.48*p+.52*ease(p))
  const dx=Math.cos(angle), dy=Math.sin(angle)
  const radius=Math.min(x/Math.abs(dx),y/Math.abs(dy))
  const line=radius*between(t,0,.135)*(1-between(t,.89,1))
  const points=[[x,y],[w,y]]
  const corner=Math.atan2(y,x)
  if(angle>=corner) points.push([w,h])
  if(angle>=Math.PI-corner) points.push([0,h])
  if(angle>=Math.PI+corner) points.push([0,0])
  if(angle>=2*Math.PI-corner) points.push([w,0])
  points.push([x+radius*dx,y+radius*dy])
  return {angle,line,points,full:p>=1,blank:p<=0}
}

export function mountPaperTurn(compare,screen,motion) {
  const needs=compare?.nextElementSibling
  if(!screen||!needs?.matches('.needs')||!needs.querySelector('.focus-list')||
     !window.CSS?.supports('clip-path','polygon(0 0,100% 0,50% 50%)'))return null
  const grid=screen.querySelector('.compare-grid')
  const tabs=screen.querySelector('.sv-tabs')
  if(!grid||!tabs)return null
  const el=cls=>{
    const node=document.createElement('div')
    node.className=cls
    return node
  }
  const track=el('fz-paper-distance')
  const sweep=el('fz-paper-sweep')
  const layer=el('fz-paper-sector')
  const baseline=el('fz-paper-ray')
  baseline.style.width='50%'
  const stroke=el('fz-paper-ray')
  const arrival=el('fz-paper-arrival')
  track.setAttribute('aria-hidden','true')
  sweep.setAttribute('aria-hidden','true')
  sweep.append(layer,baseline,stroke)
  screen.append(sweep)
  compare.append(track)
  needs.before(arrival)
  arrival.append(needs)
  compare.classList.add('fz-paper-origin')
  let previous='',covered=false
  function inputState(hide) {
    if(hide===covered)return
    covered=hide
    tabs.inert=hide
    grid.inert=hide
  }
  // Existing stage positions and tab targets must exclude the new scroll distance.
  function extra() {
    const on=motion.matches
    compare.classList.toggle('fz-paper-moving',on)
    arrival.classList.toggle('fz-paper-moving',on)
    previous=''
    if(!on) {
      inputState(false)
      arrival.style.pointerEvents=''
      return 0
    }
    const height=screen.offsetHeight
    arrival.style.setProperty('--fz-viewport',height+'px')
    return track.offsetHeight
  }
  function draw() {
    if(!motion.matches)return
    const box=arrival.getBoundingClientRect()
    const length=track.offsetHeight
    const tail=arrival.offsetHeight-needs.offsetHeight
    const h=screen.clientHeight, w=screen.clientWidth
    if(!w||!h||length<=0)return
    const state=box.top>=length?'start':box.top<=-tail?'end':[w,h,box.top,tail,length].join('/')
    if(state===previous)return
    previous=state
    const t=clamp01(1-box.top/length)
    const r=clamp01(-box.top/Math.max(1,tail))
    const {angle,line,points,full,blank}=radialFrame(w,h,t)
    layer.style.clipPath=blank?'inset(100% 0 0 0)':full?'none':
      'polygon('+points.map(([a,b])=>a+'px '+b+'px').join(',')+')'
    // The rotating ray alone draws the shared edge before and after the turn.
    baseline.style.opacity=blank||full?'0':'1'
    stroke.style.width=line+'px'
    stroke.style.transform='rotate('+angle+'rad)'
    stroke.style.opacity=String(Math.min(1,line/8))
    sweep.style.visibility=t>0?'visible':'hidden'
    inputState(t>.001)
    // The title and the list keep their own layout and active-row transitions.
    // The first row is already on the site's 48% focus line before fading in.
    const title=between(r,0,.68),list=between(r,.19,.96)
    arrival.style.setProperty('--fz-arrived',t>=1?'1':'0')
    arrival.style.pointerEvents=t>=1?'auto':'none'
    arrival.style.setProperty('--fz-title',String(title))
    arrival.style.setProperty('--fz-list',String(list))
    arrival.style.setProperty('--fz-title-shift',((1-title)*18)+'px')
    arrival.style.setProperty('--fz-list-shift',((1-list)*24)+'px')
  }
  return {extra,draw}
}
