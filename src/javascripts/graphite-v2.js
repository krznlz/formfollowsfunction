/* ФЗ · типы документации. Одна модель, четыре масштаба.
 * Координаты участка и плана в дециметрах, узел — в миллиметрах.
 * Линии проецируются в CSS-пиксели до обводки, независимо от зума и DPR.
 */
const sat = x => Math.max(0, Math.min(1, x))
const smooth = x => sat(x) ** 2 * (3 - 2 * sat(x))
const ramp = (v, a, b) => smooth((v - a) / (b - a))
const mix = (a, b, t) => a + (b - a) * t
const tau = Math.PI * 2
const labels = [
  'Мастер-план жилого квартала с озеленённым двором',
  'Аксонометрия квартала. Северный корпус в восемь этажей',
  'План типового этажа северного корпуса с лестницей и лифтами',
  'Рабочий узел примыкания перекрытия к вентилируемому фасаду'
]
const blocks = [
  [665, 65, 135, 188, 10], [244, 46, 360, 135, 8],
  [831, 314, 105, 194, 7], [47, 16, 135, 167, 6],
  [497, 475, 245, 100, 5], [98, 424, 204, 127, 8]
]
const focus = blocks[1]
// Graphite is the darkest ink, even at intersections.
const dark = '#b8b8b8', steel = '#c1c1c1', light = '#d1d1d1', faint = '#dedede'
const gray = n => {
  const v=Math.max(184,Math.min(230,n))
  return 'rgb('+v+','+v+','+v+')'
}
function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// A display list of vector paths. Group consecutive strokes of equal weight.
function drawing(make) {
  const ops = []
  const rand=randomStream(948)
  // Vary pressure on the long pencil strokes. Store once in model space
  // so the hand-drawn overshoots follow the camera without flickering.
  function pencil(x,y,X,Y,unit=1,ink=146) {
    const length=Math.hypot(X-x,Y-y), a=(X-x)/length, b=(Y-y)/length
    const px=(s,t)=>x+s*a-b*t, py=(s,t)=>y+s*b+a*t
    const p=new Path2D()
    const before=-unit*(3+rand()*12), after=length+unit*(2+rand()*9)
    const v=unit*(rand()*1.7-.85)
    p.moveTo(px(before,v),py(before,v))
    for(let i=0;i<4;i++) {
      const t=before+(after-before)*(i+1)/4
      const wobble=v+unit*(rand()-.5)
      p.quadraticCurveTo(px(t-(after-before)/8,v),py(t-(after-before)/8,v),px(t,wobble),py(t,wobble))
    }
    add(p,.5+rand()*.45,gray(ink+35+Math.round(rand()*28)))
  }
  function add(p, w=.7, color=steel, fill=null, dash=[]) {
    const prev = ops[ops.length-1]
    if (!fill && !dash.length && prev && prev.w===w && !prev.fill && !prev.dash.length && prev.color===color) {
      prev.p.addPath(p)
    } else ops.push({p,w,color,fill,dash})
  }
  function line(points,w,color,fill,dash) {
    const p = new Path2D()
    p.moveTo(...points[0])
    for(let i=1;i<points.length;i++) p.lineTo(...points[i])
    if (fill) p.closePath()
    add(p,w,color,fill,dash)
  }
  const seg=(x,y,X,Y,...args)=>line([[x,y],[X,Y]],...args)
  function rect(x,y,b,h,w,color,fill,r=0,dash) {
    const p=new Path2D()
    if(r && p.roundRect) p.roundRect(x,y,b,h,r)
    else p.rect(x,y,b,h)
    add(p,w,color,fill,dash)
  }
  function arc(x,y,r,w,color,fill,a=0,b=tau) {
    const p=new Path2D()
    p.arc(x,y,r,a,b)
    add(p,w,color,fill)
  }
  function note(text,x,y,size=9,ang=0,align='center',color=dark) {
    ops.push({text:String(text),x,y,size,ang,align,color})
  }
  function hatch(x,y,b,h,step=5,color=light,rev=false) {
    const p = new Path2D()
    for(let v=step;v<b+h;v+=step) {
      const dx=Math.min(b,v),dy=Math.min(h,v)
      p.moveTo(x+(rev?b-dx:dx), y+v-dx)
      p.lineTo(x+(rev?b-v+dy:v-dy),y+dy)
    }
    add(p,.53,color)
  }
  function dim(a,b,y,values,axis=false,size=8) {
    const pt=(s,t)=>axis?[t,s]:[s,t]
    line([pt(a[0]-5,y),pt(a[a.length-1]+5,y)],.65,steel)
    a.forEach((v,i)=>{
      line([pt(v,b),pt(v,y+Math.sign(y-b)*5)],.55,light)
      line([pt(v-2.6,y+2.6),pt(v+2.6,y-2.6)],1.25,dark)
      if(i) note(values?.[i-1]??(v-a[i-1])*100,...pt((a[i-1]+v)/2,y-size*.72),size,axis?-Math.PI/2:0)
    })
  }
  make({add,line,seg,rect,arc,note,hatch,dim,pencil})
  return function paint(ctx,mat) {
    for(const op of ops) {
      if(op.text!==undefined) {
        const {x,y,ang,size}=op
        const dx=mat.a*Math.cos(ang)+mat.c*Math.sin(ang)
        const dy=mat.b*Math.cos(ang)+mat.d*Math.sin(ang)
        const fs=size*Math.hypot(dx,dy)
        if(fs<5 || fs>32) continue
        ctx.save()
        ctx.translate(mat.a*x+mat.c*y+mat.e,mat.b*x+mat.d*y+mat.f)
        ctx.rotate(Math.atan2(dy,dx))
        ctx.font=`${fs.toFixed(1)}px Arial,sans-serif`
        ctx.textAlign=op.align
        ctx.textBaseline='middle'
        ctx.fillStyle=op.color
        ctx.fillText(op.text,0,0)
        ctx.restore()
        continue
      }
      const path=new Path2D()
      path.addPath(op.p,mat)
      if(op.fill) {ctx.fillStyle=op.fill; ctx.fill(path)}
      if(!op.w) continue
      if(op.dash.length) ctx.setLineDash(op.dash)
      ctx.strokeStyle=op.color
      ctx.lineWidth=Math.max(.5,Math.min(2,op.w))
      ctx.stroke(path)
      if(op.dash.length) ctx.setLineDash([])
    }
  }
}

function masterplan({seg,rect,arc,line,add,note,hatch,dim,pencil}) {
  const rand=randomStream(76)
  // The garden is the open part of the site. Keep the plot and its markings
  // on the perimeter, leaving an uninterrupted clearing between the buildings.
  for(let i=-500;i<1600;i+=130) for(let j=-540;j<1200;j+=125) {
    if(j>177&&j<458&&i<812) continue
    seg(i-4,j,i+4,j,.62,light);seg(i,j-4,i,j+4,.62,light)
    if(i%260===20)note('+'+(162+rand()*1.7).toFixed(2),i+5,j-6,5.4,0,'left',steel)
  }
  for(const yy of [-430,718]) {
    for(let i=-360;i<1510;i+=260) {
      rect(i,yy,240,310,.7,light)
      rect(i+22,yy+21,167,61,.8,steel,'white')
      rect(i+159,yy+97,56,186,.8,steel,'white')
      rect(i+80,yy+237,64,46,.65,light)
    }
  }
  for(const y of [-96,-36,-21,642,685]) seg(-600,y,1600,y,.7,steel)
  for(const y of [-65,664]) seg(-600,y,1600,y,.76,steel,null,[22,12])
  for(const x of [-176,-106,978,1037]) seg(x,-22,x,630,.8,steel)
  for(const x of [-144,1007]) seg(x,-22,x,630,.64,steel,null,[18,10])
  const site=[[-17,0],[958,0],[958,610],[90,610],[-17,0]]
  line(site,1.08,dark,null,[15,4,2,4])
  line([[-45,-13],[973,-13],[973,627],[71,627],[-45,-13]],.82,steel)
  rect(18,6,926,584,.8,light,null,25)
  for (const [x,y,b,h] of blocks) {
    rect(x-12,y-11,b+24,h+22,.8,steel,'#fff',8)
    for(let k=0;k<b;k+=7) seg(x+k,y+h,x+k+11,y+h+9,.55,light)
  }
  for(const [x,y,n] of [[244,12,14],[112,565,8],[685,34,5],[414,198,7]]) {
    for(let i=0;i<n;i++) {
      const px=x+i*23
      rect(px,y,22,17,.6,steel,'white')
      if(rand()>.36) rect(px+3,y+3,16,10,.65,steel,null,2)
    }
  }
  for(const d of [0,11]){
    const p=new Path2D()
    p.moveTo(81,180+d)
    p.bezierCurveTo(213,199+d,252,251+d,386,231+d)
    p.bezierCurveTo(497,219+d,633,236+d,710,275+d)
    p.bezierCurveTo(774,306+d,815-d,275,812-d,347)
    p.bezierCurveTo(808-d,424,773,465-d,727,469-d)
    p.lineTo(487,469-d)
    p.bezierCurveTo(360,469-d,388,395-d,300,396-d)
    p.lineTo(62,396-d)
    add(p,.8,steel)
  }
  // One small play court and sparse planting.
  rect(512,246,88,44,.9,steel,null,6)
  arc(556,268,8,.75,steel);seg(556,246,556,290)
  rect(512,258,14,20,.62,steel);rect(586,258,14,20,.62,steel)
  for (const [x,y,r] of [[752,316,22],[776,298,11]]) {
    arc(x,y,r,.84,steel,'white')
    arc(x,y,r*.55,.6,light)
  }
  // Individually traced tree crowns. Vary only the pencil, never the geometry between frames.
  function tree(x,y,r) {
    const p = new Path2D()
    const n=11+Math.floor(rand()*7)
    for(let i=0;i<n;i++) {
      const angle=i*tau/n, da=tau/n
      const R=r*(1+rand()*.28)
      if(!i) p.moveTo(x+r,y)
      p.quadraticCurveTo(x+Math.cos(angle+da/2)*R,y+Math.sin(angle+da/2)*R,x+Math.cos(angle+da)*r,y+Math.sin(angle+da)*r)
    }
    add(p,.57+(x%3)*.035,steel)
    arc(x,y,r*.2,.6,light)
  }
  for (let k=0;k<33;k++) for(const y of [-21,630]) tree(-78+k*34,y+rand()*4,6+rand()*5)
  for(let k=0;k<18;k++) tree(955+rand()*7,4+k*34,6+rand()*6)
  for(const [x,y,n,dx,dy] of [[47,201,7,18,3],[210,160,6,0,-19],[228,208,7,20,1],[635,12,11,0,20],[714,269,4,18,0],[787,333,5,-4,12],[176,407,10,19,0],[440,466,5,0,18],[504,465,9,23,0]]) {
    for(let k=0;k<n;k++) tree(x+dx*k+rand()*6,y+dy*k+rand()*6,6+rand()*6)
  }
  dim([47,182,244,604,665,800],40,-4,null,false,7)
  dim([98,302,497,742],580,605,null,false,7)
  for(const y of [46,181,552,575]) seg(-125,y,1068,y,.55,steel,null,[21,5,3,5])
  for(const x of [47,244,604,800]) {
    seg(x,-130,x,200,.55,light,null,[42,6,4,6])
    seg(x,467,x,705,.55,light,null,[42,6,4,6])
  }
  note('ПРОЕЗД  1',452,-49,7,0,'center',steel)

}


// Elevations and roofs share the footprint and bay spacing of the floor plan.
function makeBlock([x,y,w,d,n],i) {
  function facade(length,side) {
    return drawing(({seg,rect,line,pencil,hatch})=>{
      const bays=Math.round(length/36), bw=length/bays
      const H=n*33
      rect(0,-H-6,length,H+6,1,dark,'white')
      if(side) hatch(0,-H,length,H,12,faint)
      seg(0,-H,length,-H,.8,steel)
      for(let j=0;j<bays;j++){
        const a=bw*j
        const loggia=(j%4===0 || j===bays-1) && !side

        for(let l=0;l<n;l++) {
          const b=-33*(l+1)
          const sx=a+bw*(loggia?.08:.18), ww=bw*(loggia?.84:.64)
          rect(sx,b+4,ww,loggia?26:21,.83,steel)

          if(!side) seg(sx+ww*.62,b+4,sx+ww*.62,b+25,.65,steel)
          if(loggia) {
            rect(a+1,b+20,bw-2,11,.65,steel)

          }
          if(!l && j===Math.floor(bays/2)) line([[sx,0],[sx+ww/2,b+7],[sx+ww,0]],.5,light)
        }
      }
      for(let k=0;k<=n;k++) seg(0,-33*k,length,-33*k,k===0?1.18:.68,k===0?dark:steel)
      seg(0,-H-6,0,0,1.15,dark)
      pencil(0,-H-6,0,0,1.6)
      pencil(length,-H-6,length,0,1.6)
      for(let j=0;j<n;j+=3) pencil(0,-j*33,length,-j*33,.95,169)
    })
  }
  const roof=drawing(({seg,rect,line,hatch,pencil})=>{
    rect(0,0,w,d,1.3,dark,'white')

    rect(7,7,w-14,d-14,.6,light)
    const b=w*.5,h=d*.5
    for(const [a,t] of [[7,7],[w-7,7],[w-7,d-7],[7,d-7]]) {
      line([[a,t],w>d?[a<b?h:w-h,h]:[b,t<h?b:d-b]],.62,light)
    }
    if(w>d) seg(h,h,w-h,h,.58,light)
    else seg(b,b,b,d-b,.58,light)
    const m=Math.max(1,Math.floor(Math.max(w,d)/148))
    for(let k=0;k<m;k++){
      const a=w>d?(k+.5)*w/m:b,t=w>d?h:(k+.5)*d/m
      rect(a-18,t-15,36,30,.8,steel,'white')
      rect(a-13,t-10,15,12,.66,steel)
      hatch(a-12,t-9,13,10,4,light)
    }
    pencil(0,0,w,0,1.15)
    pencil(0,0,0,d,1.3)
    pencil(0,d,w,d,1.45)
    pencil(w,0,w,d,1.5)
  })
  const tag=drawing(({arc,note})=>{
    arc(w*.5,d*.5,15,.8,steel,'white')
    note(String(n)+' эт.',w/2,d/2,8.75)
    note('0'+(i+1),w*.5,d*.5-23,8)
  })
  return {x,y,w,d,n,front:facade(w,false),left:facade(d,true),roof,tag}
}

function plan({seg,rect,arc,line,dim,note,hatch,add,pencil}) {
  const axes=[0,36,72,108,144,180,216,252,288,324,360]
  const ys=[0,54,81,135]
  rect(-2,-2,364,139,1,dark,'white')
  function wall(x,y,b,h) {
    rect(x,y,b,h,1.18,dark,'#fafafa')
    hatch(x,y,b,h,2.4,light)
  }
  function door(x,y,sx,sy,r=8) {
    seg(x,y,x,y+sy*r,.86,dark)
    const shape=new Path2D()
    shape.moveTo(x,y+sy*r)
    shape.bezierCurveTo(x+sx*r*.552,y+sy*r,x+sx*r,y+sy*r*.552,x+sx*r,y)
    add(shape,.7,steel)
  }
  function flat(x,lower) {
    const s=lower?-1:1, Y=v=>lower?135-v:v
    const box=(a,b,w,d,r=0)=>rect(x+a,Y(b),w,d*s,.73,steel,null,r)
    const edge=(a,b,c,d)=>seg(x+a,Y(b),x+c,Y(d),.68,steel)
    const W=(a,b,w,d)=>wall(x+a,Y(b),w,d*s)
    // Bedroom, combined kitchen/living room, hallway, bathroom.
    W(35,1,1.6,32); W(35,42,1.6,12)
    W(1,33,24,1.2); W(33,33,2,1.2)
    W(20,34,1.1,10); W(20,51,1.1,3)
    W(21,42,6,1.2); W(1,53,24,2); W(34,53,38,2)
    door(x+25,Y(33),1,-s,8); door(x+25,Y(53),1,-s,9)
    edge(20,44,13,44)
    arc(x+20,Y(44),7,.63,steel,null,Math.PI/2,Math.PI)
    box(4,8,21,17,.6);box(4.5,8.5,5,7,.9);box(4.5,17,5,7,.9)
    box(11,8,14,17);box(28,5,5.5,19)
    box(3,35,7,16,1.2); box(4,36,5,14,2)
    box(12,35,6.2,4.5,1.2); box(13,36,4,2,.8)
    box(12,48,4.5,4.5,2)
    box(63,31,6,21)
    box(64,43,4,5,.9)
    box(42,8,18,8,1);box(41,8,3,11,.8);box(58,8,3,11,.8)
    edge(44,11,58,11);edge(51,11,51,16)
    box(46,21,10,5,1)
    arc(x+51,Y(39),6,.75,steel)
    for(let j=0;j<4;j++) box(49+Math.cos(j*tau/4)*8,37+Math.sin(j*tau/4)*8,4,4,1)
    note('11,6',x+18,Y(29),2.6); note('18,2',x+57,Y(49),2.6)

  }
  for(const x of [0,72,216,288]) for(const lower of [false,true]) flat(x,lower)
  for(const x of [0,72,144,216,288,360]) {
    wall(x-1,0,2,54);wall(x-1,81,2,54)
  }
  for(const y of [0,135]) for(let i=0;i<10;i++) {
    const x=i*36
    wall(x+(i?0:-2),y-2,i?8:10,4);wall(x+28,y-2,8,4)
    for(const dy of [-1.4,0,1.4]) seg(x+8,y+dy,x+28,y+dy,.8,dark)
    for(const dx of [13,23]) seg(x+dx,y-1.6,x+dx,y+1.6,.8,dark)
    if(i===1||i===8) {
      const by=y?148:-13
      line([[x,y],[x,by],[x+36,by],[x+36,y]],1,dark)
      for(let k=1;k<18;k+=2) seg(x+2*k,by,x+2*k,by+(y?-1:1)*1.5,.67,steel)
    }
  }

  for(const x of [154,188]){
    wall(x,12,2,42);wall(x+27,12,2,42)
    wall(x,12,29,2);wall(x,52,15,2)
    for (let j=0;j<11;j++) seg(x+2,24+2*j,x+27,24+2*j,.73,dark)
    rect(x+13,24,2.5,20,1,dark,'white')
    line([[x+7,44],[x+7,19],[x+21,19],[x+21,44]],.7,dark)
    line([[x+19,40],[x+21,44],[x+23,40]],.8,dark)
    door(x+15,54,1,-1,10)
  }
  for(let i=0;i<3;i++) {
    const x=145+i*23
    wall(x,81,2,28);wall(x,107,23,2)
    wall(x+1,81,6,2);wall(x+16,81,7,2)
    rect(x+3,84,18,21,.85,dark)
    line([[x+3,84],[x+21,105]],.68,steel)
    line([[x+21,84],[x+3,105]],.68,steel)
  }
  wall(144,113,72,2); hatch(145,116,69,17,3,faint)
  for(const y of [-2,54,81,137]) pencil(-1,y,362,y,.26,165)
  for(const x of [0,72,144,216,288,360]) pencil(x,0,x,135,.38,176)
  for(const x of axes) {
    seg(x,-49,x,15,.56,steel,null,[18,4,2,4]);seg(x,120,x,185,.56,steel,null,[18,4,2,4])
    for(const y of [-42,177]){
      arc(x,y,3.8,.85,dark,'white');note(x/36+1,x,y,3.3)
    }
  }
  for(const [i,y] of ys.entries()){
    seg(-51,y,411,y,.55,steel,null,[18,4,2,4])
    for(const x of [-36,396]){arc(x,y,3.8,.85,dark,'white');note('АБВГ'[i],x,y,3.3)}
  }
  for(const y of [-21,156]){
    dim(axes,y<0?-2:137,y,null,false,2.9)
    dim([0,360],y,y+(y<0?-8:8),null,false,3)
  }
  dim(ys,-3,-14,null,true,2.9);dim(ys,363,374,null,true,2.9)

  arc(252,0,9,.95,dark,null,0,tau)
  line([[258,-7],[266,-15],[291,-15]],.93,dark)
  note('Узел  01',278,-17.8,3.4)
  note('ПЛАН  ТИПОВОГО  ЭТАЖА     +3,300 … +23,100',0,-32,3.55,0,'left')
  note('1 : 100',360,-32,3.4,0,'right')
}


// Cut through the north wall. Local y=0 is the finished floor level.
// From left to right: finish, service wall, slab edge, insulation, cavity, rainscreen.
function detail({seg,rect,arc,line,add,note,hatch,dim,pencil}) {
  const rand=randomStream(96)
  for(const x of [0,200,360,420]){
    seg(x,-2450,x,850,.55,light,null,[45,7,3,7])
  }
  for(const y of [-1250,0,85,305]) seg(-3000,y,1400,y,.6,steel,null,[34,6,3,6])
  function concrete(x,y,b,h) {
    rect(x,y,b,h,1.56,dark,'white')
    const p=new Path2D()
    for(let i=0;i<b*h/2250;i++){
      const X=x+rand()*(b-10),Y=y+rand()*(h-9)
      if(i%3) {p.moveTo(X,Y);p.lineTo(X+1.6,Y+1.6)}
      else {p.moveTo(X,Y);p.lineTo(X+6,Y-1.6);p.lineTo(X+4,Y+5);p.closePath()}
    }
    add(p,.68,steel)
  }
  concrete(0,-2450,200,2535);concrete(-3100,85,3300,220);concrete(0,305,200,600)
  for(const [a,b] of [[-2450,0],[305,935]]){
    rect(-15,a,15,b-a,.96,dark)
    hatch(-15,a,15,b-a,10,steel)
  }
  rect(-3100,0,3100,15,1.15,dark,'white');hatch(-3100,0,3100,15,20,steel)
  rect(-3100,15,3100,50,1.16,dark,'white');hatch(-3100,15,3100,50,30,steel,true)
  rect(-3100,65,3100,20,.96,dark)
  
  for(const y of [114,276]){
    seg(-3100,y,175,y,1.35,dark)
    for(let i=0;i<17;i++) arc(159-i*190,y+(y===114?6:-6),4.6,.9,dark,'#b8b8b8')
  }
  line([[104,114],[175,114],[175,276],[104,276]],1.6,dark)
  // Two overlapping layers of mineral wool and a wind barrier.
  for(const [x,w] of [[200,110],[310,50]]) {
    rect(x,-2450,w,3370,1.12,dark,'#fefefe')
    const p=new Path2D()
    for(let y=-2450;y<935;y+=w*.69){
      p.moveTo(x+w/2,y)
      p.bezierCurveTo(x+w*1.14,y-w*.28,x+w*1.14,y+w*.28,x+w/2,y)
      p.bezierCurveTo(x-w*.14,y-w*.28,x-w*.14,y+w*.28,x+w/2,y)
    }
    add(p,.86,steel)
  }
  seg(363,-2450,363,951,1.45,dark)
  for(let y=-2325;y<940;y+=600) {
    rect(420,y,20,590,1.34,dark,'white')
    hatch(420,y,20,590,16,steel)
    rect(407,y+8,11,571,.98,dark)
    rect(398,y+7,6,581,.87,dark)
    for (const Y of [y+36,y+536]) {
      rect(395,Y,45,5,.88,dark,'white')
      rect(390,Y-3,6,11,.96,dark)
    }
  }
  for(const y of [-1920,-1530,-1150,-618,-274,404,670]){
    rect(198,y-4,164,8,.95,dark,'white')
    rect(359,y-31,5,62,1.14,dark,'white')
    line([[211,y-4],[356,y-27],[356,y+27],[211,y+4]],.75,steel)
  }
  for (const y of [152,246]){
    rect(108,y-8,138,16,1.16,dark,'white')
    rect(104,y-4,168,8,1.13,dark,'white')
    rect(226,y-15,12,30,1.27,dark,'white')
    rect(205,y-24,8,50,.89,dark,'white')
    
  }
  line([[222,125],[222,184],[406,184],[406,192],[213,192],[213,125]],1.35,dark,'white')
  line([[222,275],[222,215],[406,215],[406,207],[213,207],[213,275]],1.25,dark,'white')
  rect(390,162,10,76,1.15,dark,'white')
  for(const y of [177,221])arc(395,y,3.8,.9,dark,'white')
  dim([0,200,360,420],-1232,-1165,['200','160','60'],false,17)
  dim([0,440],-1160,-1102,['440'],false,17)
  dim([0,85,305],-2780,-2850,['85','220'],true,16)
  function key(x,y,X,Y,title,no,end){
    const d=end>X?1:-1
    line([[x,y],[X,Y],[end,Y]],.85,dark)
    arc(x,y,3.2,1,dark,dark)
    const a=Y-15
    note(title,X+d*10,a,16,0,d>0?'left':'right',dark)
    arc(end+d*17,Y,17,.9,dark,'white')
    note(no,end+d*17,Y,14)
  }
  key(255,-858,-208,-1125,'Минераловатная плита', '01',-613)
  key(382,-714,-175,-930,'Воздушный зазор', '02',-613)
  key(430,-625,-132,-740,'Облицовка', '03',-613)
  key(-345,197,-556,366,'Монолитное перекрытие','04',-928)
  seg(-2120,0,-2060,0,.92,dark)
  line([[-2104,-12],[-2090,0],[-2076,-12]],1.48,dark)
  line([[-2090,0],[-2090,-42],[-1975,-42]],.9,dark)
  note('+3,300',-2030,-59,18)
  note('УЗЕЛ  01     /     М  1 : 10',-2860,-1145,23,0,'left')
  line([[-2860,-1095],[-1900,-1095],[-1560,-1250]],1,dark)
  for(const x of [-2860,-1900,-860]){
    seg(x,-1640,x,-1015,.63,light,null,[28,6,3,6])
    arc(x,-1010,25,.92,dark,'white')
    note(String(1+[-2860,-1900,-860].indexOf(x)),x,-1010,20)
  }
  dim([-2860,-1900,-860,0],-1250,-1360,['960','1040','860'],false,20)

  for(const x of [0,200,440]) pencil(x,-700,x,617,3.8,142)
  for(const y of [0,305]) pencil(-1021,y,200,y,3.4,147)
}


// Preserve negative space at every camera angle, including in-between frames.
// Coordinates mark the two text columns and the rail, in viewport units.
// No translucent layer or blur is painted above the drawing.
function aperture(ctx,W,H,v,titles) {
  const stacked = W/H<=.9 || (W<=760 && H>=W)
  const low = H<=500, compact = H<=690
  const head = low ? .49 : compact ? .51 : .5366
  const foot = low ? .83 : compact ? .78 : .7451
  const edge = W<=1090 ? .929 : compact ? .90 : .823
  const pad = Math.max(12,Math.min(W*.017,H*.029))
  const rail = W*(stacked?.96:.966667) - 6
  ctx.beginPath()
  ctx.rect(0,0,W,H)
  if(stacked) {
    ctx.rect(0,H*.46-2.20*Math.min(W*.1115,H*.08)-pad,W*.93,H*.34+2.20*Math.min(W*.1115,H*.08)+pad)
  } else {
    // The title grows downwards from a fixed first line during the turn.
    const titleStart = titles.top - pad
    const titleEnd = mix(titles.firstBottom,titles.maxBottom,ramp(v,.08,.54)) + pad
    ctx.moveTo(W*.015,titleStart)
    ctx.lineTo(W*.49,titleStart)
    ctx.lineTo(W*.49,H*head-pad)
    ctx.lineTo(W*edge,H*head-pad)
    ctx.lineTo(W*edge,H*foot+pad)
    ctx.lineTo(W*.49,H*foot+pad)
    ctx.lineTo(W*.49,titleEnd)
    ctx.lineTo(W*.015,titleEnd)
    ctx.closePath()
  }
  ctx.clip('evenodd')
  const y0=H*(stacked?.24:low?.21:.2573)
  const y1=H*(stacked?.77:foot)
  const side=12
  ctx.beginPath()
  ctx.rect(0,0,W,H)
  for(let i=0;i<4;i++){
    const y=y0+side/2+(y1-y0-side)*i/3
    ctx.rect(rail-side*1.35,y-side*1.35,side*2.7,side*2.7)
  }
  ctx.clip('evenodd')
}

function model(){
  const plot=drawing(masterplan)
  const buildings=blocks.map(makeBlock)
  const floor=drawing(plan)
  const joint=drawing(detail)
  return function project(ctx,W,H,v,titles){
    const turn=ramp(v,0,1), approach=ramp(v,1,2), zoom=ramp(v,2,3)
    const rise=turn*(1-approach)
    const floorMix=ramp(v,1.31,1.97)
    const section=ramp(v,2.18,2.91)
    const cx=W*.5,cy=H*.55
    const base=Math.max(W/944,H/565)
    const iso=Math.max(W/1000,H/714)
    const unit=Math.max(W/415,H/253)
    const angle=mix(-.11,-.36,turn)*(1-approach)
    const ca=Math.cos(angle),sa=Math.sin(angle)
    const pitch=rise*.885, tilt=Math.cos(pitch)
    const s=mix(mix(base,iso,turn),unit,approach*approach)
    const up=Math.sin(pitch)*s
    const a=ca*s,b=sa*tilt*s,c=-sa*s,d=ca*tilt*s
    const X=mix(437,focus[0]+180,approach)
    const Y=mix(307,focus[1]+67.5,approach)
    const dx=cx-X*a-Y*c
    const dy=cy-X*b-Y*d+up*104
    const plane=(x,y,h=0,lift=0)=>new DOMMatrix([a,b,c,d,dx+a*x+c*y,dy+b*x+d*y-up*h+lift])
    ctx.save()
    aperture(ctx,W,H,v,titles)
    if(floorMix<1) {
      ctx.globalAlpha=(1-floorMix)*(1-ramp(rise,.03,.84))
      if(ctx.globalAlpha>.001) plot(ctx,plane(0,0))
      for(const house of buildings){
        const {x,y,w,d:depth,n}=house
        const base=plane(x,y)
        const height=n*33+6
        // Separate the two rows in the axonometric view along the open courtyard.
        const lower=y>390
        const lift=rise*(lower ?
          Math.max(0,H*(x<400?.69:.812)-(base.f+b*w-height*up)) :
          y>290 ? 0 : Math.min(0,H*(x>600?.472:.34)-(base.f+d*depth)))
        if(rise>.012) {
          ctx.globalAlpha=ramp(rise,0,.24)*(1-floorMix)
          ctx.lineWidth=.6
          ctx.strokeStyle=steel
          for(const [i,j] of [[0,0],[0,depth],[w,0],[w,depth]]) {
            const m=plane(x+i,y+j,0,lift)
            ctx.beginPath()
            ctx.moveTo(m.e,m.f+10)
            ctx.lineTo(m.e,m.f-height*up-29*rise)
            ctx.stroke()
          }
          house.left(ctx,new DOMMatrix([c,d,0,up,base.e,base.f+lift]))
          house.front(ctx,new DOMMatrix([a,b,0,up,base.e+c*depth,base.f+d*depth+lift]))
        }
        ctx.globalAlpha=1-floorMix
        const top=plane(x,y,height,lift)
        house.roof(ctx,top)
        if(v<.4) {
          ctx.globalAlpha=1-ramp(v,.06,.37)
          house.tag(ctx,top)
        }
      }
    }
    if(floorMix>0 && section<1) {
      // The corridor acts as a break in the drawing. Retain the numbered axes.
      ctx.globalAlpha=floorMix*(1-section)
      const depth=ramp(v,2,2.98)
      const scale=mix(s,unit,approach)*(1+.88*depth)
      const left=cx-(180+72*depth)*scale
      const top=H*(.345+.021*depth)
      const bottom=H*(.803+.12*depth)
      for(const north of [true,false]){
        ctx.save()
        ctx.beginPath()
        if(north)ctx.rect(0,0,W,top+scale*11)
        else ctx.rect(0,bottom-2*scale,W,H)
        ctx.clip()
        const y=north?top-55*scale:bottom-80*scale
        floor(ctx,new DOMMatrix([scale,0,0,scale,left,y]))
        ctx.restore()
      }
    }
    if(section>0){
      const size=Math.min(W/3680,H/1670)*(1.12-.12*zoom)
      const rot=(1-zoom)*-.103
      const u=size*Math.cos(rot),q=size*Math.sin(rot)
      ctx.globalAlpha=section
      joint(ctx,new DOMMatrix([u,q,-q,u,W*(.773+.055*zoom),H*(.768+.034*zoom)]))
    }
    ctx.restore()
  }
}
// Rotation is a function of distance, so it reverses on the way back.
// The small stagger makes the four squares roll in sequence.
function dial(value,i) {
  const base=Math.min(2,Math.floor(value))
  const t=value-base
  const spin=180*(base+ramp(t,.04+i*.054,.797+i*.054))
  const ink=1-ramp(Math.abs(value-i),.26,.74)
  const tint=n=>Math.round(mix(183,n,ink))
  return {spin,color:'rgb('+tint(24)+','+tint(25)+','+tint(22)+')'}
}
function copyFrame(from,to,elapsed,i){
  if(from===to) return {opacity:Number(i===to),shift:0}
  const sign=Math.sign(to-from)
  const up=ramp(elapsed,0,205),down=ramp(elapsed,196,506)
  if(i===from)return {opacity:1-up,shift:-sign*10*up}
  if(i===to)return {opacity:down,shift:sign*10*(1-down)}
  return {opacity:0,shift:0}
}
export function planView(figure) {
  const root=figure.closest('.comparison')
  const nav=root.querySelector('.sv-tabs')
  const tabs=Array.from(nav.querySelectorAll('a'))
  const buttons=Array.from(root.querySelectorAll('.compare-dots button'))
  const panels=Array.from(root.querySelectorAll('.compare-copy'))
  const canvas=figure.querySelector('canvas')
  const ctx=canvas.getContext('2d',{alpha:false})
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const wide=matchMedia('(min-width:761px)')
  const mast=document.querySelector('.mast')
  root.classList.add('fz-drawing')
  let draw,titles,points=[],frame=0,last='',size='',w=0,h=0,ratio=1
  let value=0,goal=0,from=0,to=0,start=0,prev=0,ready=false
  const queue=()=>{if(!frame)frame=requestAnimationFrame(tick)}
  function paint(now){
    const i=Math.min(2,Math.floor(value)),t=value-i
    const end=mix(points[i],points[i+1],smooth(t))
    nav.style.setProperty('--fz-end',end+'px')
    const label=labels[to]
    if(figure.getAttribute('aria-label')!==label)figure.setAttribute('aria-label',label)
    panels.forEach((panel,j)=>{
      const {spin,color}=dial(value,j)
      const {opacity,shift}=copyFrame(from,to,now-start,j)
      panel.style.setProperty('--fz-opacity',String(opacity))
      panel.style.setProperty('--fz-shift',shift+'px')
      panel.style.pointerEvents='none'
      panel.style.visibility=opacity>0?'visible':'hidden'
      buttons[j].style.setProperty('--spin',(reduce.matches?0:spin)+'deg')
      buttons[j].style.setProperty('--square-color',color)
      tabs[j].style.setProperty('--tab-color',color)
    })
    if(!ctx)return
    const key=size+'/'+value.toFixed(5)
    if(key===last)return
    last=key
    if(!draw)draw=model()
    const W=Math.round(w*ratio),H=Math.round(h*ratio)
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    ctx.setTransform(W/w,0,0,H/h,0,0)
    ctx.lineJoin='round'
    ctx.lineCap='round'
    ctx.fillStyle='white'
    ctx.fillRect(0,0,w,h)
    draw(ctx,w,h,value,titles)
  }
  function tick(now){
    frame=0
    const dt=prev?Math.min(52,Math.max(1,now-prev)):16
    prev=now
    value=mix(value,goal,1-Math.exp(-dt/96))
    if(Math.abs(goal-value)<.0006 || reduce.matches)value=goal
    const next=Math.round(value)
    if(next!==to){
      from=now-start<196 && from!==to?from:to
      to=next
      start=now
    }
    if(reduce.matches||now-start>=506)from=to
    paint(now)
    if(from!==to||value!==goal)queue()
    else prev=0
  }
  function render(input){
    const pos=root.getBoundingClientRect()
    w=figure.clientWidth; h=figure.clientHeight
    if(mast)document.body.classList.toggle('fz-in-drawing',pos.top<mast.offsetHeight&&pos.bottom>mast.offsetHeight)
    goal=Math.min(3,Math.max(0,Number(input)||0))
    if(!w||!h||pos.top>h*1.35||pos.bottom<-h*.35){
      if(frame)cancelAnimationFrame(frame)
      ready=false;prev=frame=0
      return
    }
    ratio=Math.min(2,window.devicePixelRatio||1)
    const key=[w,h,ratio,nav.offsetWidth].join('/')
    const resize=key!==size
    if(resize){
      // Read the untransformed line boxes only on a layout or font change.
      const headings=panels.map(panel=>panel.querySelector('h2'))
      const bottoms=headings.map(el=>el.offsetTop+el.offsetHeight)
      titles={top:headings[0].offsetTop,firstBottom:bottoms[0],maxBottom:Math.max(...bottoms)}
      const left=nav.getBoundingClientRect().left
      points=tabs.map(tab=>{
        const el=wide.matches?tab.lastElementChild:tab
        const box=el.getBoundingClientRect()
        return box.left+box.width/2-left
      })
      size=key
    }
    if(!ready||reduce.matches){
      if(frame)cancelAnimationFrame(frame)
      prev=frame=0
      ready=true
      value=reduce.matches?Math.round(goal):goal
      from=to=Math.round(value)
      paint(0)
    }else if(resize||goal!==value||from!==to)queue()
  }
  const invalidate=()=>{size=last='';if(ready)render(goal)}
  document.fonts?.ready.then(invalidate)
  window.addEventListener('resize',invalidate,{passive:true})
  reduce.addEventListener('change',invalidate)
  return render
}
