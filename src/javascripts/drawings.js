// Original drawings of a single, fictional residential courtyard. The long
// north wing is the ten-bay, eight-storey building followed through all sheets.
const bays = 10, floors = 8
const blocks = [
  // site x, y, width, depth, storeys
  [138,160,91,157,6], [258,160,380,110,floors], [666,160,114,110,11],
  [790,236,82,186,7], [185,391,106,108,10], [315,423,251,76,5], [601,405,104,94,8]
]
const ink='#303b3c', grey='#778481', pale='#b9bfba', red='#ac5944', blue='#537586'
const mid='#d5dad5', white='#fffefa'
const clamp = x => Math.max(0, Math.min(1,x))
const sheetNames=[
  ['Мастер-план','ГП','01'], ['Объёмное решение','ЭП','01'], ['Фасад в осях 1–11','ЭП','02'],
  ['План типового этажа','П','01'], ['Разрез 1–1','Р','01'], ['Узел 1. Примыкание перекрытия','Р','02']
]
export const formats=[[1000,700],[950,650],[790,336],[948,630],[580,700],[468,612]]

function pen(ctx){
  function paint(path,fill,stroke,width) {
    if(fill){ctx.fillStyle=fill;ctx.fill(path)}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(path)}
  }
  function line(x,y,r,b,stroke=grey,width=1) {
    const p=new Path2D()
    p.moveTo(x,y);p.lineTo(r,b)
    paint(p,null,stroke,width)
  }
  function poly(points,fill,stroke=ink,width=1){
    const p=new Path2D()
    for(const [x,y] of points)p.lineTo(x,y)
    p.closePath()
    paint(p,fill,stroke,width)
  }
  function rect(x,y,w,h,fill,stroke,width=1){
    if(fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.strokeRect(x,y,w,h)}
  }
  function circle(x,y,r,fill,stroke,width=1){
    const p=new Path2D()
    p.arc(x,y,r,0,Math.PI*2)
    paint(p,fill,stroke,width)
  }
  function label(str,x,y,size=10,color=ink,align='center'){
    ctx.fillStyle=color
    ctx.font=size+'px Arial, sans-serif'
    ctx.textAlign=align
    ctx.fillText(str,x,y)
  }
  function dimension(x,y,end,n,offset=10){
    line(x,y,end,y,ink)
    for(const a of [x,end]){
      line(a,y+offset,a,y-6)
      line(a-4,y+4,a+4,y-4,ink,1.8)
    }
    label(n,(x+end)/2,y-5,10)
  }
  function axis(x,y,tag,r=11){
    circle(x,y,r,white,ink,1.3)
    label(tag,x,y+4,11)
  }
  function hatch(x,y,w,h,gap=7,color=grey){
    for(let i=0;i<w+h;i+=gap){
      line(x+Math.max(0,i-h),y+Math.min(i,h),x+Math.min(w,i),y+Math.max(0,i-w),color,.85)
    }
  }
  return {paint,line,poly,rect,circle,label,dimension,axis,hatch}
}

function titleBlock(ctx,index,w,h){
  const {rect,line,label}=pen(ctx)
  const [name,phase,n]=sheetNames[index]
  const x=w-395, y=h-69
  rect(x,y,373,47,'#fffefaec',ink,1.4)
  for(const a of [80,293,333])line(x+a,y,x+a,y+47,ink)
  line(x,y+17,x+373,y+17,ink)
  line(x,y+32,x+80,y+32)
  line(x+42,y,x+42,y+47)
  label('ФЗ',x+21,y+13,11)
  label('К–08',x+61,y+13,10)
  label('Лист',x+353,y+12,9)
  label('Стадия',x+313,y+12,9)
  label('Жилой квартал   /   Северный корпус',x+186,y+12,10)
  label(name,x+186,y+36,12)
  label(n,x+353,y+38,16)
  label(phase,x+313,y+38,16)
}

function site(ctx,sketch){
  const {paint,line,poly,rect,circle,label,dimension}=pen(ctx)
  // Seed the survey marks and tree crowns once for identical registration.
  let seed=831
  function random(){seed=(seed*16807)%2147483647; return seed/2147483647}
  function tree(x,y,r=8){
    circle(x+3,y+4,r,'#565e4326')
    const leaf=['#a2b493','#c3cb9c','#869e80','#b4c39f'][Math.floor(random()*4)]
    circle(x,y,r,sketch?'#edf0e6':leaf,'#6a805f',.75)
    circle(x-1,y,r*.56,null,'#ffffff90',.9)
    line(x-2,y,x+2,y,grey)
    line(x,y-2,x,y+2,grey)
  }
  ctx.save()
  ctx.beginPath();ctx.rect(21,21,958,580);ctx.clip()
  for(let i=0;i<34;i++){
    const x=random()*1000, y=random()*600
    ctx.save();ctx.translate(x,y);ctx.rotate(i%2===0?.12:-.14)
    rect(-48,-34,96,68,'#f3f2ed',pale,.8)
    rect(-41,-29,78,56,null,pale,.8)
    for(let j=0;j<4;j++)line(-40+j*19,-28,-40+j*19,27,pale,.7)
    ctx.restore()
  }
  for(let i=0;i<14;i++){
    const x=i*82
    line(x,5,x-85,610,pale,.7)
    line(0,i*49,1000,i*49-70,pale,.7)
  }
  function road(x,y,r,b,width){
    line(x,y,r,b,pale,width+21)
    line(x,y,r,b,white,width+19)
    line(x,y,r,b,'#d7d7d2',width)
    ctx.setLineDash([12,10]);line(x,y,r,b,'#fff',1.8);ctx.setLineDash([])
  }
  road(54,-30,180,646,37);road(932,-20,932,640,45)
  road(0,83,1000,83,46);road(0,561,1000,561,35)
  const boundary=[[91,121],[896,121],[896,531],[168,531]]
  poly(boundary,'#f7f5eb',grey)
  poly([[105,131],[886,131],[886,519],[178,519]],sketch?'#f7f8f2':'#c6cfb2',pale)
  const path=(d,c,w)=>paint(new Path2D(d),null,c,w)
  const street='M302 533 L302 376 C302 343 327 343 327 309 L327 292 L720 292 Q748 292 748 321 L748 539'
  path(street,white,38);path(street,'#d9d8d1',25)
  const garden='M165 340 C357 313 348 460 481 374 S616 312 694 377 Q772 415 855 296 M387 266 L546 417 M682 261 L563 371 L401 389 L304 414'
  path(garden,'#aeb69f',16);path(garden,white,14)
  for(const [x,y,w,h,color] of [[350,314,63,38,'#d6ab8e'],[503,316,82,49,'#98babb'],[605,348,85,36,'#d2b69a']]){
    rect(x,y,w,h,sketch?'#f6efe5':color,white,3)
    rect(x+4,y+4,w-8,h-8,null,white)
    line(x+w/2,y+4,x+w/2,y+h-4,white)
    circle(x+w/2,y+h/2,8,null,white)
  }
  for(let i=0;i<25;i++){
    const x=198+i*26
    tree(x,142,7+random()*3)
    tree(x,511,6+random()*3)
    if(i<14){tree(884,150+26*i);tree(122+26*i*.18,150+26*i,6)}
  }
  for(let i=0;i<104;i++){
    const x=161+random()*710,y=273+random()*144
    if((x>332 && x<717 || x<188 || x>768 || y>365) &&
      (y<305 || y>389 || x<349 || x>694 || x>435&&x<490 || x>587&&x<602))tree(x,y,4+random()*7)
  }
  for(let i=0;i<20;i++)rect(335+i*18,272,17,13,'#e1e2db',white,1.3)
  for(let i=0;i<12;i++){
    rect(763,319+i*14,22,13,'#e1e2db',white)
    if(i%4)rect(766,321+i*14,16,8,'#b4b8af')
  }
  ctx.setLineDash([20,5,4,5]);poly(boundary,null,red,2.1);ctx.setLineDash([])
  for(const [i,[x,y,w,h,n]] of blocks.entries()){
    if(!sketch)poly([[x,y],[x+n*4,y-n*5],[x+w+n*4,y-n*5],[x+w+n*4,y+h-n*5],[x+w,y+h],[x+w,y]],'#38463e42',null)
    rect(x,y,w,h,white,ink,sketch?1:3.4)
    rect(x+5,y+5,w-10,h-10,null,grey,.8)
    for(let j=0;j<Math.floor(w/72);j++){
      rect(x+14+j*72,y+7,27,11,'#ebede9',grey)
      rect(x+18+j*72,y+h-5,30,8,white,ink,1.4)
    }
    label('0'+(i+1),x+w/2,y+h/2-1,17)
    label(n+' эт.',x+w/2,y+h/2+17,12,grey)
  }
  dimension(258,192,638,'36 000')
  for(let i=0;i<165;i++){
    const x=random()*965,y=random()*570+10
    if(x>94 && x<897 && y>110 && y<540)continue
    line(x-3,y,x+3,y);line(x,y-3,x,y+3)
    label((123+random()*4).toFixed(2),x+5,y-2,7,grey,'left')
  }
  ctx.restore()
  if(!sketch){
    label('С Х Е М А   З А С Т Р О Й К И',41,632,13,ink,'left')
    for(let i=0;i<5;i++)rect(41+i*36,648,36,6,i%2?white:ink,ink)
    label('0',41,670);label('7',113,670);label('17 м',221,670)
    circle(920,75,29,white,ink)
    poly([[916,43],[931,92],[918,84],[907,93]],ink)
    label('С',915,37,11)
  }
}

// Raise every storey in the site's own coordinate system. Inverse projection
// keeps the verticals upright as the tracing paper rotates into place.
export function raiseBuildings(ctx,t,upX,upY){
  const {line,poly,rect}=pen(ctx)
  for(const [i,[x,y,w,d,n]] of blocks.entries()){
    const progress=clamp(t*1.35-i*.055)
    const levels=n*progress*progress*(3-2*progress)
    const rise=15, dx=rise*upX, dy=rise*upY
    const a=levels*dx,b=levels*dy, bottom=y+d
    if(!levels)continue
    poly([[x,y],[x+a,y+b],[x+a,bottom+b],[x,bottom]],'#bbc2be',ink,1.7)
    poly([[x,bottom],[x+w,bottom],[x+w+a,bottom+b],[x+a,bottom+b]],'#fbfaf4',ink,1.7)
    for(let k=0;k<levels;k++){
      const l=x+k*dx,f=bottom+k*dy
      line(l,f,l+w,f,ink,1.2)
      line(l,f,l,f-d,grey)
      if(levels-k<.8)continue
      const count=i===1?bays:Math.floor(w/24)
      for(let j=0;j<count;j++){
        const s=l+6+j*(w/count), r=s+(w/count)*.56
        poly([[s,f-1],[r,f-1],[r+dx*.7,f+dy*.7-1],[s+dx*.7,f+dy*.7-1]],j%3===0?'#88938f':'#c1ceca',ink,.85)
        line(s+3,f-1,s+3+dx*.7,f+dy*.7-1,white,1.15)
      }
      for(let j=0;j<d-14;j+=20)line(l+dx*.43,f-j-5+dy*.43,l+dx*.43,f-j-14+dy*.43,'#69716e',4)
    }
    rect(x+a,y+b,w,d,white,ink,2)
    rect(x+a+4,y+b+4,w-8,d-8,null,grey,1.2)
    for(let j=0;j<Math.floor(w/80);j++){
      const s=x+a+15+j*80
      rect(s-3,y+b+24,41,20,'#b1b8b3',grey)
      rect(s,y+b+18,41,20,'#fafaf5',ink)
      rect(s+4,y+b+23,12,10,mid,grey)
    }
  }
}

function elevation(ctx){
  const {rect,line,dimension,label,axis}=pen(ctx)
  for(let i=0;i<=bays;i++){
    const p=89+i*60
    ctx.setLineDash([12,3,2,3]);line(p,26,p,242,pale);ctx.setLineDash([])
    if(i<bays)dimension(p,213,p+60,'3600',-22)
    axis(p,242,i+1)
  }
  rect(89,33,600,152,'#f3efe3',ink,2)
  for(const i of [1,6])rect(89+i*60,24,80,9,mid,ink)
  for(let j=0;j<floors;j++){
    const t=185-j*18.5
    line(89,t,689,t,ink)
    label(j?'+'+(j*3.3).toFixed(3):'±0.000',734,t+3,10)
    line(689,t,710,t,ink)
    for(let i=0;i<bays;i++){
      const l=89+i*60
      if(i%3===0)rect(l,t-18,60,17,'#d7c2ac')
      for(let f=0;f<3;f++){
        rect(l+3+f*19,t-16,15,14,i%3===0?'#697578':'#9ba9a9',ink)
        line(l+7+f*19,t-16,l+7+f*19,t-2,white)
      }
      if(i%3===1)rect(l-1,t-6,62,6,'#eff3eecc',ink)
    }
  }
  line(28,185,730,185,ink,3)
}

function floorPlan(ctx){
  const {rect,line,circle,label,axis,dimension,hatch}=pen(ctx)
  const left=91, top=133, pitch=76, bottom=top+286
  const fills=['#f0e2d4','#e0e8e7','#e7e8d7']
  for(let i=0;i<=bays;i++){
    const x=left+i*pitch
    ctx.setLineDash([23,5,4,5]);line(x,86,x,504,grey);ctx.setLineDash([])
    axis(x,518,i+1,13)
    if(i<bays)dimension(x,454,x+pitch,'3600',-51)
  }
  dimension(left,482,left+760,'36 000')
  dimension(left,100,left+760,'36 000',50)
  for(const [i,y] of [bottom,bottom-119,top+119,top].entries()){
    ctx.setLineDash([24,6,3,6]);line(60,y,894,y,grey);ctx.setLineDash([])
    axis(49,y,'АБВГ'[i],13)
    if(i!==3){
      ctx.save();ctx.translate(885,y);ctx.rotate(-Math.PI/2)
      dimension(0,0,i===1?48:119,i===1?'2200':'5650',-46)
      ctx.restore()
    }
  }
  rect(left,top,760,286,white,ink,7)
  rect(left,top+119,760,48,'#ecedea',ink,4)
  for(const side of [0,1]){
    ctx.save()
    ctx.translate(left,side?bottom:top)
    ctx.scale(1,side?-1:1)
    for(let i=0;i<bays;i++){
      const x=i*pitch
      if(!side && (i===2||i===7)){
        rect(x,0,76,119,'#f0f1ec',ink,5)
        for(let j=0;j<=12;j++)line(x+6,21+j*6,x+70,21+j*6,ink)
        rect(x+36,21,4,72,ink)
        line(x+21,84,x+21,26,red,2)
        line(x+21,26,x+15,38,red,2)
        continue
      }
      const c=fills[Math.floor(i/2)%3]
      rect(x,0,76,119,c,ink,i%2?3:5)
      rect(x+6,-21,64,21,null,ink,1.8)
      line(x+6,-17,x+70,-17,grey)
      rect(x+13,-3,50,6,white,ink)
      line(x+13,0,x+63,0,ink)
      rect(x+3,72,36,45,'#fbfaf5',ink,3)
      rect(x+6,77,11,34,null,grey)
      circle(x+28,107,6,null,grey)
      rect(x+23,77,12,16,mid,grey)
      hatch(x+23,77,12,16,4)
      line(x+39,72,x+50,72,ink,3)
      line(x+58,119,x+58,101,ink,1.5)
      rect(x+40,116,18,6,c)
      ctx.beginPath();ctx.arc(x+58,119,18,Math.PI,1.5*Math.PI);ctx.lineWidth=1;ctx.strokeStyle=grey;ctx.stroke()
      if(i%2){
        rect(x+5,9,31,43,null,grey)
        rect(x+8,11,25,9,white,pale)
        line(x+5,24,x+36,24)
      }else{
        rect(x+6,27,8,36,white,grey)
        rect(x+14,32,8,26,null,grey)
        circle(x+42,30,10,null,grey)
      }
    }
    ctx.restore()
    for(let i=0;i<bays;i++){
      if(!side && (i===2||i===7))continue
      const x=left+i*pitch, y=side?bottom-53:top+53
      label(i%2?'14,5':'12,8',x+54,y,11)
      line(x+43,y+3,x+66,y+3,ink)
    }
  }
  for(const [i,x] of [left+152,left+532].entries()){
    rect(x,top+166,76,58,mid,ink,5)
    for(let j=0;j<2;j++){
      rect(x+6+34*j,top+173,29,44,white,ink)
      line(x+6+34*j,top+173,x+35+34*j,top+217)
      line(x+35+34*j,top+173,x+6+34*j,top+217)
    }
    label('ЛК–0'+(i+1),x+38,top+151,12)
  }
  ctx.setLineDash([30,5,6,5]);line(360,49,360,533,red,2.4);ctx.setLineDash([])
  for(const y of [65,511]){
    line(360,y-11,360,y+11,ink,5);line(360,y,380,y,ink,2)
    label('1',387,y+4,15)
  }
  label('П Л А Н    2 – 8    Э Т А Ж Е Й',42,568,13,ink,'left')
  for(let j=0;j<3;j++){
    rect(42,580+j*5,165-j*28,1.6,grey)
    rect(256+j*48,565,45,24,fills[j],pale)
  }
}

function section(ctx){
  const {rect,line,label,axis,dimension,hatch,circle}=pen(ctx)
  const base=519
  for(const [i,x] of [107,249,304,446].entries()){
    ctx.setLineDash([18,4,3,4]);line(x,42,x,605,grey);ctx.setLineDash([])
    axis(x,603,'АБВГ'[i])
    if(i<3)dimension(x,572,[249,304,446][i],i===1?'2200':'5650',-38)
    rect(x-4,base+6,8,34,ink)
    rect(x-13,base+36,26,5,ink)
  }
  hatch(28,base+6,523,31,7)
  for(let n=0;n<floors;n++){
    const y=base-n*55
    rect(107,y-55,339,55,'#faf9f2',ink)
    rect(107,y-55,35,55,'#e1e3dd')
    for(const x of [107,249,304,446])rect(x-4,y-55,8,55,ink)
    for(const x of [159,362]){
      rect(x,y-42,30,41,'#dfe5e3',grey)
      line(x+15,y-42,x+15,y)
      line(x,y-33,x+30,y-33)
    }
    rect(203,y-38,19,38,null,grey)
    for(let j=0;j<10;j++){
      rect(253+j*4.5,y-j*2.7-3,5,3,ink)
      rect(294-j*4.5,y-30-j*2.7,5,3,ink)
    }
    rect(74,y-2,399,6,ink)
    rect(74,y-7,399,5,'#c2cac5',ink)
    for(const a of [74,473])line(a,y-7,a,y-22,ink,2)
    line(436,y,502,y,ink)
    label(n?'+'+(3.3*n).toFixed(3):'±0.000',515,y-3,12)
  }
  rect(101,65,351,15,mid,ink,2)
  hatch(103,65,348,15)
  rect(244,45,65,20,white,ink,3)
  line(29,base+4,546,base+4,ink,3)
  circle(447,244,26,null,red,3)
  line(454,220,497,155,red,2);axis(500,143,'1',14)
}

function detail(ctx){
  const {rect,line,label,hatch,circle,axis,dimension,poly}=pen(ctx)
  ctx.setLineDash([30,5,4,5]);line(179,39,179,506,red,1.8);ctx.setLineDash([])
  axis(179,521,'Г',15)
  rect(34,212,210,75,'#d5d7d3',ink,4)
  hatch(36,214,206,70,12)
  for(const y of [223,276]){
    line(42,y,232,y,red,3)
    for(let k=0;k<8;k++)circle(49+25*k,y,3.8,ink)
  }
  rect(35,184,209,28,'#efe3d5',ink,2)
  hatch(35,184,209,28,5)
  rect(35,175,209,9,'#929d9e',ink,2)
  for(const y of [66,287]){
    rect(164,y,80,y===66?109:154,'#e4e6df',ink,4)
    hatch(164,y,80,y===66?109:154,11)
  }
  rect(246,66,56,375,'#ece8d1',ink,2)
  for(let i=0;i<15;i++){
    const y=66+13+i*24
    ctx.beginPath();ctx.moveTo(248,y-12);ctx.bezierCurveTo(245,y+10,299,y-14,299,y+12)
    ctx.bezierCurveTo(299,y+26,248,y-26,248,y-12)
    ctx.strokeStyle=grey;ctx.lineWidth=1.6;ctx.stroke()
  }
  line(306,63,306,442,blue,3)
  for(let j=0;j<4;j++){
    const y=66+94*j
    rect(335,y,13,90,'#ba8267',ink,2)
    line(332,y,332,y+85,ink,3)
    rect(232,y+46,101,6,'#9badaf',ink,2)
    rect(241,y+41,9,17,ink)
    poly([[309,y+39],[325,y+49],[309,y+59]],white,ink,2)
  }
  for(const [i,[x,y,end]] of [[206,86,42],[270,129,84],[339,164,132],[321,214,183],[229,271,300],[305,341,389],[336,399,435]].entries()){
    circle(x,y,3.6,ink);line(x,y,379,end,ink,1.3);line(379,end,421,end,ink)
    label('0'+(i+1),400,end-5,13)
  }
  for(const [a,b,size] of [[164,244,200],[244,302,150],[302,348,110]])dimension(a,477,b,size,-42)
  for(const [i,str] of ['Покрытие пола','Стяжка','Плита перекрытия'].entries()){
    const y=71+27*i
    label(str,40,y,11,ink,'left');line(40,y+5,131,y+5,ink)
    line(131,y+5,72+i*22,179+i*21,ink)
  }
}

export function printSheet(ctx,index){
  const [w,h]=formats[index]
  const {rect,line}=pen(ctx)
  rect(22,22,w-44,h-44,null,grey,1)
  if(index===0)site(ctx,false)
  if(index===1){
    ctx.save();ctx.translate(-25,-25)
    site(ctx,true)
    ctx.restore()
  }
  if(index===2)elevation(ctx)
  if(index===3)floorPlan(ctx)
  if(index===4)section(ctx)
  if(index===5)detail(ctx)
  if(index===2)line(22,195,w-22,195,grey)
  titleBlock(ctx,index,w,h)
}
