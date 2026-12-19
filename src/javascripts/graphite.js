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
  [665, 58, 135, 192, 10], [244, 42, 360, 135, 8],
  [798, 298, 100, 145, 7], [47, 42, 135, 214, 6],
  [497, 379, 245, 100, 5], [167, 352, 240, 127, 8]
]
const focus = blocks[1]
const light = '#c9c9c9', steel = '#b7b7b7', dark = '#858585', faint = '#dedede'
const gray = n => `rgb(${n},${n},${n})`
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
    add(p,.5+rand()*.45,gray(ink+Math.round(rand()*42)))
    const start=length*rand()*.69, end=start+length*(.08+rand()*.16)
    seg(px(start,-v),py(start,-v),px(end,-v),py(end,-v),.52,light)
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
      ctx.lineWidth=op.w
      ctx.stroke(path)
      if(op.dash.length) ctx.setLineDash([])
    }
  }
}

function masterplan({seg,rect,arc,line,add,note,hatch,dim,pencil}) {
  const rand=randomStream(76)
  // Survey lines, adjacent parcels, curb and carriageway.
  for(let i=-500;i<1600;i+=100) for(let j=-500;j<1160;j+=100) {
    seg(i-5,j,i+5,j,.6,light);seg(i,j-5,i,j+5,.6,light)
    if(i%300===0) note('+'+(162+rand()*1.7).toFixed(2),i+5,j-6,5.4,0,'left',steel)
  }
  for(const yy of [-430,630]) {
    for(let i=-360;i<1510;i+=260) {
      rect(i,yy,240,310,.7,light)
      rect(i+6,yy+8,228,293,.6,light,null,10)
      rect(i+22,yy+21,167,61,.8,steel,'white')
      rect(i+25,yy+24,161,55,.55,light)
      rect(i+159,yy+97,56,186,.8,steel,'white')
      rect(i+80,yy+237,64,46,.65,light)
      seg(i+22,yy+52,i+189,yy+52,.6,light)
      for(let j=0;j<10;j++) rect(i+16+j*11,yy+110,11,20,.5,light)
    }
  }
  for(const y of [-111,-99,-95,-36,-32,-22,549,563,567,609,613,621]) seg(-600,y,1600,y,.7,steel)
  for(const y of [-65,588]) seg(-600,y,1600,y,.8,steel,null,[22,12])
  for(const y of [-94,567]) for(const x of [-85,935]) for(let i=0;i<8;i++) {
    rect(x+i*5,y,2.4,y<0?56:42,.52,light)
  }
  for(const x of [-182,-178,-110,-106,978,982,1033,1037]) seg(x,-22,x,549,.78,steel)
  for(const x of [-144,1007]) seg(x,-22,x,549,.64,steel,null,[18,10])
  const site=[[-17,0],[929,0],[929,516],[137,516],[-17,0]]
  line(site,1.08,dark,null,[15,4,2,4])
  line([[-45,-13],[946,-13],[946,531],[120,531],[-45,-13]],.82,steel)
  line([[-29,11],[906,11],[906,500],[151,500],[-2,11]],.7,steel)
  for(const d of [0,5,21,24]) rect(15+d,13+d,881-d*2,487-d*2,.68,steel,null,25)
  for (const [x,y,b,h] of blocks) {
    rect(x-12,y-11,b+24,h+22,.68,steel,'#fff',8)
    rect(x-6,y-5,b+12,h+10,.65,light,null,4)
  }
  for(const [x,y,n] of [[244,12,14],[280,492,11],[550,493,9],[685,13,5],[49,277,5],[414,198,7]]) {
    for(let i=0;i<n;i++) {
      const px=x+i*23
      rect(px,y,22,17,.6,steel,'white')
      if(rand()>.36) {
        rect(px+3,y+3,16,10,.65,steel,null,2)
        rect(px+7,y+4,8,8,.5,light,null,1)
      }
    }
  }
  for(const [x,y,w,h] of blocks) {
    for(let k=0;k<w;k+=3.5) seg(x+k,y+h,x+k+11,y+h+9,.55,steel)
    for(let k=0;k<h;k+=3.5) seg(x+w,y+k,x+w+11,y+k+9,.55,steel)
    pencil(x,y-4,x+w,y-4,2,162)
    pencil(x+w+4,y+h,x+w+4,y,2,174)
  }
  for(const y of [-36,549,613]) pencil(-45,y,927,y,1.4)
  pencil(-17,0,137,516,1.3)
  // Garden paths around the courtyard.
  for (const d of [0,8,20]) {
    const p=new Path2D()
    p.moveTo(221-d,225-d)
    p.bezierCurveTo(368,186-d,405,286-d,521,241-d)
    p.bezierCurveTo(614,202-d,642+d,230-d,684+d,280)
    p.bezierCurveTo(710+d,332+d,657,367+d,526,345+d)
    p.bezierCurveTo(391,322+d,329,309+d,253,322+d)
    p.bezierCurveTo(173-d,336+d,162-d,243-d,221-d,225-d)
    p.closePath()
    add(p,.78,steel,'white')
  }
  rect(245,242,100,55,.9,steel,null,9)
  rect(249,246,92,47,.6,light,null,7)
  arc(295,269,10,.72,steel);seg(295,246,295,293)
  rect(249,258,16,23,.68,steel);rect(325,258,16,23,.68,steel)
  for (const [x,y,r] of [[582,292,40],[621,274,19],[485,293,18],[531,286,13],[383,274,16]]) {
    arc(x,y,r,.86,steel,'white')
    arc(x,y,r-4,.58,light)
    arc(x-3,y,r*.33,.78,steel)
  }
  for(let i=0;i<6;i++) {rect(352+18*i,224+i*3,11,3,.6,steel);rect(434+i*19,354+i*1.7,12,3,.6,steel)}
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
    arc(x,y,r*.82,.5,light,null,1.6,4.7)
    for(let k=0;k<4;k++) {
      const a=rand()*tau
      seg(x,y,x+Math.cos(a)*r*.69,y+Math.sin(a)*r*.69,.51,light)
    }
  }
  for (let k=0;k<45;k++) {
    for(const y of [-21,546]) tree(-78+k*24,y+rand()*4,6+rand()*4)
  }
  for (let k=0;k<24;k++) tree(955+rand()*7,4+k*22,6+rand()*5)
  for (let k=0;k<18;k++) tree(-52+k*8,12+k*28,9+rand()*6)
  for(const [x,y,n,dx,dy] of [[70,325,6,13,21],[172,281,6,-5,9],[210,160,8,0,-13],[220,208,9,15,-.4],[635,12,14,0,14],[714,269,4,18,0],[745,313,5,-4,12],[176,337,12,17,-1],[273,224,6,15,2],[478,311,5,17,3],[765,450,3,-2,16],[439,375,5,0,18]]) {
    for(let k=0;k<n;k++) tree(x+dx*k+rand()*9,y+dy*k+rand()*8,6+rand()*8)
  }
  dim([47,182,244,604,665,800],40,-4,null,false,7)
  dim([167,407,497,742],480,522,null,false,7)
  dim([42,177,352,479],192,128,null,true,7)
  for(const y of [42,177,352,479]) seg(-125,y,1068,y,.55,steel,null,[21,5,3,5])
  for(const x of [47,244,604,800]) seg(x,-130,x,705,.5,light,null,[42,6,4,6])
  for (let i=0;i<10;i++) hatch(29+i*10,230+i*23,10,26,4,faint)
  note('ПРОЕЗД  1',452,-49,7,0,'center',steel)
  note('ПРОЕЗД  2',452,603,7,0,'center',steel)
}


// Elevations and roofs share the footprint and bay spacing of the floor plan.
function makeBlock([x,y,w,d,n],i) {
  function facade(length,side) {
    return drawing(({seg,rect,line,pencil,hatch})=>{
      const bays=Math.round(length/36), bw=length/bays
      const H=n*33
      rect(0,-H-6,length,H+6,1,dark,'white')
      if(side) hatch(0,-H,length,H,5.3,faint)
      seg(0,-H,length,-H,.8,steel)
      for(let j=0;j<bays;j++){
        const a=bw*j
        const loggia=(j%4===0 || j===bays-1) && !side
        seg(a+2,-H,a+2,0,.62,light)
        for(let l=0;l<n;l++) {
          const b=-33*(l+1)
          const sx=a+bw*(loggia?.08:.18), ww=bw*(loggia?.84:.64)
          rect(sx,b+4,ww,loggia?26:21,.83,steel)
          seg(sx+2,b+5,sx+2,b+25,.65,light)
          seg(sx+ww*.62,b+4,sx+ww*.62,b+25,.65,steel)
          if(loggia) {
            rect(a+1,b+20,bw-2,11,.65,steel)
            for(let u=1;u<5;u++) seg(a+u*bw/5,b+20,a+u*bw/5,b+31,.56,light)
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
    rect(3,3,w-6,d-6,.88,steel)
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
      rect(a-16,t-13,32,26,.6,light)
      rect(a-13,t-10,15,12,.66,steel)
      hatch(a-12,t-9,13,10,3,light)
      for(let u=0;u<4;u++) rect(a+5,t-10+u*5,7,3,.6,light)
    }
    for(let j=12;j<w-8;j+=36) {rect(j,10,7,4,.65,steel);rect(j,d-14,7,4,.65,steel)}
    for(let j=22;j<d-19;j+=28) {rect(w-14,j,4,7,.6,steel);rect(10,j,4,7,.6,steel)}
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
    hatch(x,y,b,h,1.2,light)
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
    box(11,8,14,17); box(4,26,4.5,4.5); box(4,2.4,4.5,4.5)
    box(28,5,5.5,19)
    for(let j=5;j<23;j+=6) {edge(28,j,33.5,j+6);edge(33.5,j,28,j+6)}
    box(3,35,7,16,1.2); box(4,36,5,14,2)
    box(12,35,6.2,4.5,1.2); box(13,36,4,2,.8)
    box(12,48,4.5,4.5,2)
    box(63,31,6,21)
    for(let j=32;j<48;j+=6) edge(63,j,69,j)
    for(const a of [64.5,67.5]) for(const b of [34,37]) arc(x+a,Y(b),.88,.55,dark)
    box(64,43,4,5,.9)
    box(42,8,18,8,1);box(41,8,3,11,.8);box(58,8,3,11,.8)
    edge(44,11,58,11);edge(51,11,51,16)
    box(46,21,10,5,1)
    arc(x+51,Y(39),6,.75,steel)
    for(let j=0;j<4;j++) box(49+Math.cos(j*tau/4)*8,37+Math.sin(j*tau/4)*8,4,4,1)
    note('11,6',x+18,Y(29),2.6); note('18,2',x+57,Y(49),2.6)
    note('3,8',x+15,Y(42),2.2)
  }
  for(const x of [0,72,216,288]) for(const lower of [false,true]) flat(x,lower)
  for(const x of [0,72,144,216,288,360]) {
    wall(x-1,0,2,54);wall(x-1,81,2,54)
  }
  for(const y of [0,135]) for(let i=0;i<10;i++) {
    const x=i*36
    wall(x+(i?0:-2),y-2,i?8:10,4);wall(x+28,y-2,8,4)
    for(const dy of [-1.4,-.6,.6,1.4]) seg(x+8,y+dy,x+28,y+dy,.8,dark)
    for(const dx of [13,14,22,23]) seg(x+dx,y-1.6,x+dx,y+1.6,.8,dark)
    if(i===1||i===8) {
      const by=y?148:-13
      line([[x,y],[x,by],[x+36,by],[x+36,y]],1,dark)
      for(let k=1;k<18;k++) seg(x+2*k,by,x+2*k,by+(y?-1:1)*1.5,.67,steel)
    }
  }
  for(const x of [0,360]) wall(x-1,54,2,27)
  for(const x of [154,188]){
    wall(x,12,2,42);wall(x+27,12,2,42)
    wall(x,12,29,2);wall(x,52,15,2)
    for (let j=0;j<11;j++) seg(x+2,24+2*j,x+27,24+2*j,.73,dark)
    rect(x+13,24,2.5,20,1,dark,'white')
    line([[x+7,44],[x+7,19],[x+21,19],[x+21,44]],.7,dark)
    line([[x+19,40],[x+21,44],[x+23,40]],.8,dark)
    door(x+15,54,1,1,10)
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
    seg(x,-49,x,185,.56,steel,null,[18,4,2,4])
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
  for(const x of [181,300]) seg(x,-36,x,169,.8,dark,null,[30,6,3,6])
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
  for(const x of [-960,-650,-216,0,200,360,420,450,1020]){
    seg(x,-840,x,850,.55,light,null,[45,7,3,7])
  }
  for(const y of [-520,-330,0,85,305,470]) seg(-1490,y,1400,y,.6,steel,null,[34,6,3,6])
  function concrete(x,y,b,h) {
    rect(x,y,b,h,1.56,dark,'white')
    const p=new Path2D()
    for(let i=0;i<b*h/980;i++){
      const X=x+rand()*(b-10),Y=y+rand()*(h-9)
      if(i%3) {p.moveTo(X,Y);p.lineTo(X+1.6,Y+1.6)}
      else {p.moveTo(X,Y);p.lineTo(X+6,Y-1.6);p.lineTo(X+4,Y+5);p.closePath()}
    }
    add(p,.68,steel)
  }
  concrete(0,-920,200,1005);concrete(-1550,85,1750,220);concrete(0,305,200,600)
  for(const [a,b] of [[-940,0],[305,935]]){
    rect(-15,a,15,b-a,.96,dark)
    hatch(-15,a,15,b-a,10,steel)
  }
  rect(-1500,0,1500,15,1.22,dark,'white');hatch(-1500,0,1500,15,8,steel)
  rect(-1500,15,1500,50,1.16,dark,'white');hatch(-1500,15,1500,50,16,steel,true)
  rect(-1500,65,1500,20,.96,dark)
  for(let i=-1500;i<0;i+=20) line([[i,85],[i+10,65],[i+20,85]],.65,steel)
  for(const y of [114,276]){
    seg(-1500,y,175,y,1.5,dark)
    for(let i=0;i<12;i++) arc(159-i*150,y+(y===114?6:-6),4.6,.9,dark,'#b7b7b7')
  }
  line([[104,114],[175,114],[175,276],[104,276]],1.6,dark)
  // Two overlapping layers of mineral wool and a wind barrier.
  for(const [x,w] of [[200,110],[310,50]]) {
    rect(x,-920,w,1840,1.12,dark,'#fefefe')
    const p=new Path2D()
    for(let y=-922;y<935;y+=w*.53){
      p.moveTo(x+w/2,y)
      p.bezierCurveTo(x+w*1.14,y-w*.28,x+w*1.14,y+w*.28,x+w/2,y)
      p.bezierCurveTo(x-w*.14,y-w*.28,x-w*.14,y+w*.28,x+w/2,y)
    }
    add(p,.86,steel)
  }
  seg(363,-940,363,951,1.45,dark)
  for(let y=-525;y<940;y+=600) {
    rect(420,y,20,590,1.34,dark,'white')
    hatch(420,y,20,590,8,steel)
    rect(407,y+8,11,571,.98,dark)
    rect(398,y+7,6,581,.87,dark)
    for (const Y of [y+36,y+536]) {
      rect(395,Y,45,5,.88,dark,'white')
      rect(390,Y-3,6,11,.96,dark)
    }
  }
  for(const y of [-618,-274,404,670]){
    rect(198,y-4,164,8,.95,dark,'white')
    rect(359,y-31,5,62,1.14,dark,'white')
    line([[211,y-4],[356,y-27],[356,y+27],[211,y+4]],.75,steel)
  }
  for (const y of [152,246]){
    rect(108,y-8,138,16,1.16,dark,'white')
    rect(104,y-4,168,8,1.13,dark,'white')
    rect(226,y-15,12,30,1.27,dark,'white')
    rect(205,y-24,8,50,.89,dark,'white')
    for(let i=0;i<10;i++) seg(111+i*8,y-7,117+i*8,y+7,.6,steel)
  }
  line([[222,125],[222,184],[406,184],[406,192],[213,192],[213,125]],1.35,dark,'white')
  line([[222,275],[222,215],[406,215],[406,207],[213,207],[213,275]],1.25,dark,'white')
  rect(390,162,10,76,1.15,dark,'white')
  for(const y of [177,221])arc(395,y,3.8,.9,dark,'white')
  for(const y of [-458,560]){
    dim([0,200,310,360,420,440],y-52,y,['200','110','50','60',''],false,14)
    dim([0,440],y,y+43,['440'],false,15)
  }
  dim([-330,0,85,305,470],-704,-825,['330','85','220','165'],true,15)
  dim([0,305],-816,-876,['305'],true,14)
  function key(x,y,X,Y,title,no,end){
    const d=end>X?1:-1
    line([[x,y],[X,Y],[end,Y]],.85,dark)
    arc(x,y,3.2,1,dark,'#999')
    const a=Y-15
    note(title,X+d*10,a,16,0,d>0?'left':'right',dark)
    arc(end+d*17,Y,17,.9,dark,'white')
    note(no,end+d*17,Y,14)
  }
  key(269,-206,579,-360,'Минераловатная плита', '01',848)
  key(383,-108,619,-226,'Воздушный зазор', '02',850)
  key(430,-53,608,-102,'Облицовка', '03',849)
  key(350,187,571,108,'Кронштейн','04',848)
  key(392,226,607,354,'Направляющая','05',850)
  key(-451,7,-582,-280,'Покрытие пола','06',-927)
  key(-541,40,-663,-169,'Стяжка','07',-927)
  key(-345,197,-556,405,'Монолитное перекрытие','08',-928)
  seg(-1085,0,-1035,0,.92,dark)
  line([[-1071,-12],[-1057,0],[-1043,-12]],1.58,dark)
  line([[-1057,0],[-1057,-42],[-959,-42]],.9,dark)
  note('+3,300',-1008,-59,18)
  note('УЗЕЛ  01     /     М  1 : 10',-760,-395,19,0,'left')
  seg(-760,-366,-375,-366,.86,dark)
  seg(100,-761,100,808,.8,dark,null,[32,6,3,6])
  arc(100,459,23,.94,dark,'white');note('А',100,459,20)
  for(const x of [0,200,360,440]) pencil(x,-700,x,617,3.8,142)
  for(const y of [0,85,305]) pencil(-1021,y,200,y,3.4,147)
}


// Orthographic projection: a single unbroken camera arc from the block
// to the north building. Bring its roof down to the plan's cut plane.
function model() {
  const plot=drawing(masterplan)
  const buildings=blocks.map(makeBlock)
  const floor=drawing(plan)
  const joint=drawing(detail)
  const guides=drawing(({seg})=>{
    for(const [x,y,w,d] of blocks) {
      for(const a of [x,x+w]) seg(a,-90,a,650,.56,light)
      for(const b of [y,y+d]) seg(-120,b,1130,b,.56,light)
    }
  })
  return function project(ctx,W,H,v,drift) {
    const turn=ramp(v,0,1), approach=ramp(v,1,2), zoom=ramp(v,2,3)
    const rise=turn*(1-approach)
    const section=ramp(v,2.38,2.70)
    const cx=W*.5, cy=H*.535
    const base=Math.max(W/1040,H/632)
    const iso=Math.max(W/1080,H/705)
    const unit=Math.max(W/394,H/214)
    const angle=mix(-.273,-.51,turn)*(1-approach) - .055*Math.sin(zoom*Math.PI)
    const ca=Math.cos(angle),sa=Math.sin(angle)
    const pitch=rise*.935
    const tilt=Math.cos(pitch)
    const s=mix(mix(base,iso,turn),unit,approach**2) * (1+drift) * Math.pow(8,zoom)
    const up=Math.sin(pitch)*s
    const a=ca*s,b=sa*tilt*s,c=-sa*s,d=ca*tilt*s
    const X=mix(448,focus[0]+180+72*ramp(v,2,2.57),approach)
    const Y=mix(250,focus[1]+67.5*(1-ramp(v,2,2.57)),approach)
    const dx=cx-X*a-Y*c
    const dy=cy-X*b-Y*d+up*119
    const plane=(x,y,h=0)=>new DOMMatrix([a,b,c,d,dx+a*x+c*y,dy+b*x+d*y-up*h])
    const fade=(alpha)=>{
      if(alpha<=0) return
      ctx.fillStyle=`rgba(255,255,255,${alpha})`
      ctx.fillRect(0,0,W,H)
    }
    if(v<2) {
      plot(ctx,plane(0,0))
      if(rise>.01){
        ctx.globalAlpha=rise*.75
        guides(ctx,plane(0,0))
        ctx.globalAlpha=1
      }
      for(const house of buildings){
        const {x,y,w,d:depth,n}=house
        const base=plane(x,y)
        const height=n*33+6
        if(rise>.01) {
          ctx.globalAlpha=ramp(rise,0,.26)
          ctx.lineWidth=.5
          ctx.strokeStyle=steel
          for(const [i,j] of [[0,0],[0,depth],[w,0],[w,depth]]) {
            const m=plane(x+i,y+j)
            ctx.beginPath()
            ctx.moveTo(m.e,m.f+10)
            ctx.lineTo(m.e,m.f-height*up-36*rise)
            ctx.stroke()
          }
          ctx.globalAlpha=1
          house.left(ctx,new DOMMatrix([c,d,0,up,base.e,base.f]))
          house.front(ctx,new DOMMatrix([a,b,0,up,base.e+c*depth,base.f+d*depth]))
        }
        const top=plane(x,y,height)
        house.roof(ctx,top)
        if(v<.4) {
          ctx.globalAlpha=1-ramp(v,.08,.4)
          house.tag(ctx,top)
          ctx.globalAlpha=1
        }
      }
      fade(ramp(v,1.56,2))
    }
    if(v>1.55 && section<1) {
      ctx.globalAlpha=ramp(v,1.55,1.96)
      floor(ctx,plane(focus[0],focus[1],270))
      ctx.globalAlpha=1
      fade(section)
    }
    if(section>0){
      const size=Math.max(W/2110,H/1240)*(1.43-.43*zoom+drift)
      const rot=(1-zoom)*-.28
      const u=size*Math.cos(rot),q=size*Math.sin(rot)
      ctx.globalAlpha=section
      joint(ctx,new DOMMatrix([u,q,-q,u,cx-(1-zoom)*160,cy+139*size]))
      ctx.globalAlpha=1
    }
    fade(.02)
  }
}

export function planView(figure) {
  const root=figure.closest('.comparison')
  const nav=root.querySelector('.sv-tabs')
  const tabs=Array.from(nav.querySelectorAll('a'))
  const canvas=figure.querySelector('canvas')
  const ctx=canvas.getContext('2d',{alpha:false})
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  root.classList.add('fz-drawing')
  let draw, last='', points, size='', end=-1
  const invalidate=()=>{size=''}
  document.fonts?.ready.then(invalidate)
  window.addEventListener('resize',invalidate,{passive:true})
  const motion=window.matchMedia('(min-width:761px)')
  const head=document.querySelector('.mast')
  return function render(value) {
    const pos=root.getBoundingClientRect()
    const H=figure.clientHeight,W=figure.clientWidth
    if(head) document.body.classList.toggle('fz-in-drawing',pos.top<head.offsetHeight && pos.bottom>head.offsetHeight)
    if(!W || !H || pos.top>H*1.35 || pos.bottom< -H*.35) return
    const v=Math.min(3,Math.max(0,Number(value)||0))
    const i=Math.floor(v)
    const ratio=Math.min(2,window.devicePixelRatio||1)
    const key=[W,H,ratio,nav.offsetWidth].join('/')
    if(size!==key) {
      const left=nav.getBoundingClientRect().left
      points=tabs.map(tab=>{
        const el=motion.matches ? tab.lastElementChild : tab
        const box=el.getBoundingClientRect()
        return box.left+box.width/2-left
      })
      size=key
    }
    const next=mix(points[i],points[Math.min(i+1,3)],smooth(v-i))
    if(next!==end) {nav.style.setProperty('--fz-end',next+'px');end=next}
    const label=labels[Math.round(v)]
    if(figure.getAttribute('aria-label')!==label) figure.setAttribute('aria-label',label)
    if(!ctx) return
    const p=sat(-pos.top/Math.max(1,pos.height-H))
    const drift=reduce.matches?0:.038*Math.sin(p*6*Math.PI)
    const frame=key+'/'+v.toFixed(5)+'/'+drift.toFixed(4)
    if(frame===last) return
    last=frame
    if(!draw) draw=model()
    const w=Math.round(W*ratio),h=Math.round(H*ratio)
    if(canvas.width!==w || canvas.height!==h) {canvas.width=w;canvas.height=h}
    ctx.setTransform(w/W,0,0,h/H,0,0)
    ctx.lineJoin='round'
    ctx.lineCap='round'
    ctx.fillStyle='white'
    ctx.fillRect(0,0,W,H)
    draw(ctx,W,H,v,drift)
  }
}
