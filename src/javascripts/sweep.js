export const clamp = t => Math.max(0, Math.min(1, t))
export function ease(value, start=0, end=1) {
  const t = clamp((value-start)/(end-start))
  return t*t*(3-2*t)
}

export function sweep(panel,line,width,height,t,fromBottom=false,startY=0) {
  const progress = ease(t,.045,.79)
  const angle = Math.PI*(fromBottom ? -progress : progress-1)
  const x = width*(.5-.14*Math.sin(Math.PI*t)**2)
  const offset = (height*.54+1)*(ease(t,0,.48)-ease(t,.63,1))-1
  const y = fromBottom ? height-offset : offset+startY*(1-ease(t,0,.48))
  const r = Math.hypot(width,height)+4
  const dx = r*Math.cos(angle), dy = r*Math.sin(angle)
  const point = (a,b) => a+'px '+b+'px'
  panel.style.clipPath = t<=0 ? 'inset(100% 0 0)' : t>=1 ? 'none' :
    'polygon('+[point(x-dx,y-dy),point(x+dx,y+dy),
      point(x+dx-dy,y+dy+dx),point(x-dx-dy,y-dy+dx)].join(',')+')'
  line.style.transform = 'translate3d('+(x-dx)+'px,'+(y-dy)+'px,0) rotate('+angle+'rad)'
  line.style.opacity = t>0 && t<1 ? 1 : 0
  panel.style.pointerEvents = t===0 ? 'none' : ''
}
