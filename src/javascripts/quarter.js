import {formats, printSheet, raiseBuildings} from './drawings.js'

function phase(t, start, end){
  const n=Math.max(0,Math.min(1,(t-start)/(end-start)))
  return n*n*(3-2*n)
}

// Cache the printed sheets, including edge lift, folds and contact shadows.
// Only the changing projection of the model is drawn live.
function sheet(index,scale){
  const [w,h]=formats[index]
  const paper=document.createElement('canvas')
  paper.width=Math.ceil((w+120)*scale)
  paper.height=Math.ceil((h+120)*scale)
  const c=paper.getContext('2d')
  c.scale(scale,scale)
  c.translate(60,60)
  const contour=new Path2D()
  contour.moveTo(0,0)
  contour.quadraticCurveTo(w*.37,7,w,-4)
  contour.quadraticCurveTo(w-6,h*.38,w+2,h-12)
  contour.quadraticCurveTo(w*.76,h+5,w*.45,h)
  contour.quadraticCurveTo(w*.22,h-4,-3,h+1)
  contour.quadraticCurveTo(6,h*.53,0,0)
  contour.closePath()
  c.save()
  c.fillStyle='#fffef9'
  for(const [blur,y,alpha] of [[22,15,.22],[5,4,.17]]){
    c.shadowBlur=blur*scale
    c.shadowColor='rgba(53,45,33,'+alpha+')'
    c.shadowOffsetY=y*scale
    c.shadowOffsetX=-y*.41*scale
    c.fill(contour)
  }
  c.restore()
  c.clip(contour)
  printSheet(c,index)
  const grain=c.createLinearGradient(0,0,w,h*.23)
  for(const [offset,color] of [[0,'#8b80621a'],[.09,'#fffffe0c'],[.45,'#fff0'],[.49,'#4940300f'],
    [.5,'#fff4'],[.56,'#fff0'],[.87,'#fff1'],[.96,'#73685013'],[1,'#fffa']]){
    grain.addColorStop(offset,color)
  }
  c.fillStyle=grain
  c.fillRect(-6,-6,w+12,h+12)
  return paper
}

export function planView(figure){
  const canvas=figure.querySelector('canvas')
  const ctx=canvas.getContext('2d')
  if(!ctx)return ()=>{}
  let last=-1, size=0, density=0
  const sheets=[]
  let massing
  function layer(index,t,x,y,a,b,c,d,model=0){
    if(t<=0)return
    const [w,h]=formats[index]
    const lift=1-t, direction=index%2?1:-1
    ctx.save()
    ctx.translate(x+lift*direction*43,y-lift*152)
    ctx.rotate(lift*direction*.175)
    ctx.transform(a,b,c,d*(1-lift*.18),0,0)
    ctx.translate(-w/2,-h/2)
    ctx.globalAlpha=phase(t,0,.62)
    if(lift>0){
      ctx.shadowOffsetY=lift*size*55
      ctx.shadowBlur=lift*size*48
      ctx.shadowColor='rgba(36,33,23,.19)'
    }
    sheets[index]??=sheet(index,density)
    ctx.drawImage(sheets[index],-60,-60,w+120,h+120)
    if(model>0){
      ctx.shadowColor='transparent'
      ctx.translate(-25,-25)
      // Project world height onto the display vertical, not the paper normal.
      const det=a*d-b*c
      raiseBuildings(ctx,model,c/det,-a/det)
    }
    ctx.restore()
  }

  return function render(value){
    const w=figure.clientWidth, h=figure.clientHeight
    if(!w || !h)return
    const zoom=Math.min(2,devicePixelRatio || 1,1800/Math.max(w,h))
    const width=Math.round(w*zoom), height=Math.round(h*zoom)
    if(canvas.width!==width || canvas.height!==height){
      canvas.width=width
      canvas.height=height
      last=-1
      massing=null
    }
    if(value===last)return
    last=value
    size=Math.min(width/1320,height/1130)
    const nextDensity=size>1.16?1.55:1.2
    if(nextDensity!==density){sheets.length=0;density=nextDensity}
    ctx.setTransform(1,0,0,1,0,0)
    ctx.clearRect(0,0,width,height)
    ctx.setTransform(size,0,0,size,width/2,height/2)
    ctx.imageSmoothingQuality='medium'

    const sketch=phase(value,0,.4)
    const plan=phase(value,1,2)
    const working=phase(value,2,3)
    const tilt=.31+.05*sketch
    const y=-52*sketch
    const depth=.87-.14*sketch
    // Once construction is complete, the lower two sheets move as a unit.
    // Reuse that projection instead of redrawing every window on every frame.
    if(value<.77 || !massing){
      layer(0,1,0,y,.975,-tilt,.38,depth)
      layer(1,sketch,0,y-18,.975,-tilt,.38,depth,(value-.29)/.48)
      if(value>=.77){
        massing=document.createElement('canvas')
        massing.width=width
        massing.height=height
        massing.getContext('2d').drawImage(canvas,0,0)
        ctx.clearRect(-width/size,-height/size,width*2/size,height*2/size)
      }
    }
    if(value>=.77){
      ctx.save()
      ctx.setTransform(1,0,0,1,0,42*plan*size)
      ctx.drawImage(massing,0,0)
      ctx.restore()
    }
    layer(2,phase(value,.62,1),72,228-10*plan,1.08,-.21,.23,.95)
    layer(3,plan,-24,8-42*working,1.077,.052,-.096,1.012)
    layer(4,phase(value,2,2.63),-210,-16,.98,-.19,.21,.97)
    layer(5,phase(value,2.38,3),219,66,1.036,.129,-.155,1.049)
  }
}
