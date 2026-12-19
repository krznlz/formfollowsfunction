// Local scroll coordinates keep the prototype reversible between the model and footer.
const track = document.querySelector('.closing')
const $ = selector => track.querySelector(selector)
const screen = $('.closing-screen')
const plane = $('.closing-plane'), rule = $('.closing-rule')
const white = $('.closing-white'), tint = $('.closing-tint')
const intro = $('.fz-partners'), finish = $('.facade'), text = $('.facade-copy')
const under = $('.closing-under'), echo = $('.closing-echo'), note = $('.facade-copy p')
const [lead, mid, last] = track.querySelectorAll('#facade-title span')
const marker = $('.facade-marker')
const bridge = $('.closing-bridge')
const flight = document.querySelector('.flight-stage')
const returnRule = flight.querySelector('.flight-rule')
const motion = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:500px)')
const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,t)=>a+(b-a)*t;
const ramp=(a,b,x)=>clamp((x-a)/(b-a));
const smooth=(a,b,x)=>{const t=ramp(a,b,x);return t*t*(3-2*t)};
const out=t=>1-(1-t)**3;
function shift(el,y,x=0){el.style.transform='translate3d('+x+'px,'+y+'px,0)'}
function clip(el,value){el.style.clipPath=value;el.style.webkitClipPath=value}
let w,h,end,entry,center,lh,diag,offset,pos=0,target=0,raf=0,prev=0;
// The rule and both text masks use the same point and direction.
function halfPlane(x,y,c,s){
  const dx=c*diag, dy=s*diag;
  const point=(u,v)=>u+'px '+v+'px';
  return 'polygon('+[point(x-dx,y-dy),point(x+dx,y+dy),
    point(x+dx-dy,y+dy+dx),point(x-dx-dy,y-dy+dx)].join(',')+')';
}
function rotation(progress) {
  const turn = smooth(.008,.566,progress)
  const angle = Math.PI*(turn-1)
  const cx = w*(.5-.152*Math.sin(turn*Math.PI)**2*(1-smooth(.245,.39,progress)))
  return {angle, cx}
}

// Repeat the same half-turn on the way out. The stroke and the edge of
// the white stage always share the very same axis, including on rewind.
function revealFlight(t) {
  const sweep = ramp(.16, .94, t)
  const lift = smooth(.16, .67, t)
  plane.style.opacity = 1 - lift
  plane.style.translate = '0 ' + (-h * .16 * lift) + 'px'
  track.style.setProperty('--wash', (100*smooth(.51,.89,t)) + '%')
  flight.style.setProperty('--drawing', smooth(.76, 1, t))
  if (sweep === 0 || sweep === 1) {
    clip(flight, sweep === 0 ? 'inset(100% 0 0)' : 'none')
    returnRule.style.opacity = 0
    return
  }
  const {angle, cx} = rotation(.566 * ramp(.04,.79,sweep))
  const height = h + offset
  const cy = (height*.54+1) * (smooth(0,.46,sweep) - smooth(.63,1,sweep)) - 1
  const c = Math.cos(angle), s = Math.sin(angle)
  clip(flight,halfPlane(cx,cy,c,s))
  returnRule.style.transform = 'translate3d('+cx+'px,'+cy+'px,0) rotate('+angle+'rad)'
  returnRule.style.opacity = .76 * smooth(0,.1,sweep) * (1-smooth(.9,1,sweep))
}

function render(progress){
  const p=ramp(0,.965,progress);
  const exit=entry ? clamp((progress-1)*end/entry) : 0;
  if(entry) revealFlight(exit);
  screen.style.setProperty('--seam',smooth(.92,1,p)*(1-smooth(.13,.21,exit)));
  const {angle,cx}=rotation(p);
  const axis=.594*h;
  const cy=mix(h-.5,axis,smooth(0,.354,p));
  const c=Math.cos(angle),s=Math.sin(angle);
  const close=smooth(.697,.801,p);
  const radius=diag*(1-close);
  rule.style.transform='translate3d('+(cx-radius*c)+'px,'+(cy-radius*s-.5)+'px,0) rotate('+angle+'rad) scaleX('+(1-close)+')';
  rule.style.opacity=(.32+.43*smooth(.0,.13,p))*(1-smooth(.685,.785,p));
  clip(plane,p>=.754?'none':halfPlane(cx,cy,c,s));
  const leave=h*(1.34*p+.21*p*p);
  shift(intro,-leave);
  intro.style.visibility=p>.62?'hidden':'visible';
  // A narrow strip of white closes up to the fixed horizontal edge.
  const warm=smooth(.561,.736,p);
  const bottom=out(ramp(.589,.756,p));
  clip(tint,'inset('+(axis*(1-warm))+'px 0 '+(h-axis)+'px 0)');
  clip(white,'inset(0 0 '+((h-axis)*bottom)+'px 0)');
  white.style.visibility=p>=.756?'hidden':'visible';
  const first=axis+.022*h;
  const exitY=axis-lh*1.02;
  let y=first+Math.max(0,.566-p)*1.21*h;
  if(p>.566){
    const u=ramp(.566,.75,p);
    // Keep the first word travelling at the same speed as it crosses the rule.
    const arrival=1-(1-u)*(1-u);
    y=mix(first,exitY,arrival);
  }
  const land=smooth(.721,.985,p);
  y=mix(y,center,land);
  shift(text,y-center);
  const split=p>=.557 && p<.754;
  under.style.visibility=split?'visible':'hidden';
  if(split){
    clip(under,'inset(0 0 '+(h-axis)+'px 0)');
    shift(echo,y,lh*.037*Math.sin(Math.PI*ramp(.567,.716,p)));
  }
  finish.style.visibility=p<.24?'hidden':'visible';
  const appear=(el,a,b,k)=>{
    const q=smooth(a,b,p);
    el.style.opacity=q;
    shift(el,(1-q)*lh*k);
  };
  appear(mid,.741,.922,.14);
  appear(last,.778,.969,.16);
  appear(note,.841,1,.12);
  appear(marker,.799,.962,-.11);
}
function tick(t){
  raf=0;
  const dt=prev?Math.min(48,t-prev):16.67;
  prev=t;
  const diff=target-pos;
  const step=Math.min(Math.abs(diff)*(1-Math.exp(-dt/86)),dt/1120);
  pos+=Math.sign(diff)*step;
  if(Math.abs(target-pos)<.000035)pos=target;
  render(pos);
  if(pos!==target)raf=requestAnimationFrame(tick);
  else prev=0;
}

function position() {
  const box = track.getBoundingClientRect()
  return Math.max(0,Math.min(1 + entry/end, (offset - box.top) / end))
}
function onScroll() {
  if (!motion.matches) return
  target = position()
  // Large jumps must never leave the drawing hidden while the camera moves.
  if (target === 1 + entry/end && pos !== target) {
    pos = target
    render(pos)
  }
  if (!raf && target !== pos) raf = requestAnimationFrame(tick)
}
function measure() {
  cancelAnimationFrame(raf)
  raf = prev = 0
  track.classList.toggle('is-animated', motion.matches)
  if (!motion.matches) {
    track.style.removeProperty('--wash')
    flight.style.removeProperty('--drawing')
    flight.style.removeProperty('clip-path')
    flight.style.removeProperty('-webkit-clip-path')
    for (const layer of [screen,plane,rule,intro,white,tint,under,echo,finish,text,mid,last,note,marker,returnRule]) {
      layer.removeAttribute('style')
    }
    return
  }
  w = screen.clientWidth
  h = screen.clientHeight
  offset = document.querySelector('.mast').offsetHeight
  entry = bridge.offsetHeight
  end = Math.max(1,track.offsetHeight - h - entry)
  diag = Math.hypot(w,h+offset) + 8
  center = (h - text.getBoundingClientRect().height) / 2
  lh = lead.getBoundingClientRect().height
  rule.style.width = (2 * diag) + 'px'
  pos = target = position()
  render(pos)
}
window.addEventListener('scroll', onScroll, {passive:true})
window.addEventListener('resize',measure)
window.addEventListener('pageshow',measure)
motion.addEventListener('change',measure)
document.fonts.ready.then(measure)
measure()
