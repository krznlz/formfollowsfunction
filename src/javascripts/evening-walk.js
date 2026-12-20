import {ease} from './team-shared.js'

// Coordinates in metres, with the two street fronts on z = 0. The horizontal
// field of view, shifted horizon and crop register each stop to its photograph.
const views=[
  {x:-25, y:2.1, z:-118, yaw:10, f:.81, horizon:.652, crop:[.51,.64]},
  {x:0, y:1.8, z:-22, yaw:0, f:.81, horizon:.648, crop:[.5,.74]},
  {x:-4.5, y:1.85, z:-10.65, yaw:38, f:.85, horizon:.66, crop:[.64,.72]}
]
const radians=Math.PI/180
const mix=(a,b,t)=>a+(b-a)*t
const gardenAxis=z=>-25+25*ease(z,-106,-39)+2.55*Math.sin((z+118)*.18)*(1-ease(z,-114,-89))

// Each plane is an opaque silhouette plus a few pens, from construction
// lines to the light strips inside the canopy and the glazed entrance.
const pens=[['#ffffff36',.68],['#fafaf685',.78],['#f5f4eddd',1.06],['#f4d5a5',1.2]]
function surface(contour=null) {
  const edges=pens.map(()=>[])
  function line(pen,...points){
    for(let i=1;i<points.length;i++)edges[pen].push(points[i-1],points[i])
  }
  if(contour)line(2,...contour,contour[0])
  return {contour,edges,line}
}

function elevation(point,width,levels){
  const lintel=5.1, top=lintel+levels*3
  const wall=surface([point(0,0),point(width,0),point(width,top),point(0,top)])
  const across=(h,pen)=>wall.line(pen,point(0,h),point(width,h))
  const upright=(x,low,high,pen)=>wall.line(pen,point(x,low),point(x,high))
  // Glazed lobby, transoms and paired piers.
  for(let n=0;n<10;n++){
    const x=n*width/10
    upright(x,0,lintel,1)
    upright(x+.13,0,lintel,0)
    upright(x+width/20,0,lintel,0)
  }
  across(.16,1)
  across(2.84,1)
  across(2.92,0)
  across(lintel-.43,3)
  across(lintel,2)
  const centre=width/2
  for(const s of [-1,1]){
    const jamb=centre+s*1.65
    wall.line(1,point(jamb,0),point(jamb,2.7),point(centre,2.7))
    upright(centre+s*.19,.68,1.66,2)
  }
  for(let n=1;n<levels;n++){
    const y=lintel+n*3
    across(y,n%2?0:1)
    if(n%2===0)across(y-.34,1)
  }
  for(let n=1;n<12;n++){
    const x=n*width/12
    upright(x,lintel,top,n===2||n===10?2:1)
    if(n>=2&&n<=10){
      upright(x+.32,lintel,top,1)
      upright(x+.48,lintel,top,0)
    }
  }
  return wall
}

function tower(left,z,levels,width=18){
  const right=left+width
  return {
    left,right,
    front:elevation((u,y)=>[left+u,y,z],width,levels),
    west:elevation((u,y)=>[left,y,z+u],16,levels),
    east:elevation((u,y)=>[right,y,z+u],16,levels)
  }
}

function paving(){
  const ground=surface()
  const at=(u,z)=>[gardenAxis(z)+u,0,z]
  for(const u of [-2.4,-2.16,-1.2,0,1.2,2.16,2.4]){
    for(let z=-118;z<58;z++){
      if(z>=-16&&z<-5)continue
      ground.line(Math.abs(u)===2.4?2:0,at(u,z),at(u,z+1))
    }
  }
  for(let z=-118;z<58;z+=1.2){
    if(z<=-16||z>=-5)ground.line(0,at(-2.16,z),at(2.16,z))
  }
  for(const z of [-16,-15.86,-5.14,-5,-4.55,-1.2]){
    ground.line(1,[-70,0,z],[76,0,z])
  }
  for(let x=-42;x<51;x+=4)ground.line(1,[x,0,-10.5],[x+2.35,0,-10.5])
  for(let x=-32;x<42;x+=1.6){
    ground.line(0,[x,0,-5],[x,0,0])
  }
  for(let z=-15.7;z<-5.4;z+=.92){
    ground.line(1,[6,0,z],[11,0,z],[11,0,z+.41],[6,0,z+.41],[6,0,z])
  }
  return ground
}

function pavilion(){
  // Project the four corners of the pavilion back onto the garden plane.
  const a=views[0], sin=Math.sin(a.yaw*radians), cos=Math.cos(a.yaw*radians)
  function post(u,d){
    const x=(u-.5)*d/a.f
    return [a.x+x*cos+d*sin,0,a.z+d*cos-x*sin]
  }
  const left=post(.622,24), front=post(.91,16.3), right=post(1.165,22.4)
  const at=(s,t,y)=>[0,1,2].map(i=>i===1?y:front[i]+s*(left[i]-front[i])+t*(right[i]-front[i]))
  const roof=y=>[at(0,0,y),at(1,0,y),at(1,1,y),at(0,1,y)]
  const slab=surface(roof(4.85))
  const edge=roof(5.2)
  slab.line(2,...edge,edge[0])
  for(let i=0;i<4;i++)slab.line(1,edge[i],roof(4.85)[i])
  for(let j=1;j<12;j++)slab.line(0,at(j/12,0,4.85),at(j/12,1,4.85))
  const columns=surface()
  for(const [u,v] of [[.04,.04],[.52,.04],[.96,.04],[.96,.96],[.04,.96]]){
    for(const dx of [-.012,.012])columns.line(2,at(u+dx,v,0),at(u+dx,v,4.85))
  }
  columns.line(3,at(.06,.94,4.82),at(.06,.06,4.82),at(.94,.06,4.82),at(.94,.94,4.82))
  for(const y of [.12,.42,.55,.88]){
    columns.line(1,at(.2,.48,y),at(.82,.48,y),at(.82,.89,y))
  }
  for(let i=0;i<8;i++)columns.line(0,at(.2+i*.088,.48,.12),at(.2+i*.088,.48,.88))
  return [slab,columns]
}

function tree(x,z,h,seed){
  const tree=surface()
  const point=(u,y,v)=>[x+u*h,y*h,z+v*h]
  for(const dx of [-.008,.008])tree.line(1,point(dx,0,0),point(dx,.34,0),point(dx-.018,.56,0),point(dx,.84,0))
  for(let j=0;j<11;j++){
    const a=seed+j*2.4, r=.14+.075*Math.cos(j*2.87)
    const branch=(l,y)=>point(l*r*Math.cos(a),y,l*r*Math.sin(a))
    const y=.24+j*.049
    tree.line(1,branch(0,y),branch(.56,y+.09),branch(.8,y+.21))
    tree.line(0,branch(.56,y+.09),branch(1,y+.14),branch(1.1,y+.2))
  }
  for(let j=0;j<2;j++){
    const outline=[]
    for(let n=0;n<=48;n++){
      const a=n*Math.PI/24, k=1+.07*Math.sin(a*7+seed)+.08*Math.sin(a*11+j)
      outline.push(point(k*.21*Math.sin(a+j*.17),.68+k*.31*Math.cos(a),.16*Math.sin(a+j*1.1)))
    }
    tree.line(j===0?1:0,...outline)
  }
  return tree
}

function lights(x,z) {
  const lamp=surface()
  for(const dx of [-.06,.06])lamp.line(1,[x+dx,0,z],[x+dx,.83,z])
  lamp.line(3,[x-.05,.45,z],[x-.05,.83,z],[x+.05,.83,z],[x+.05,.45,z])
  lamp.line(0,[x,0,z],[x,0,z-.95])
  return lamp
}

function neighbourhood(){
  const far=[tower(-19,56,9,14),tower(5,56,11,14)]
  const near=[tower(-53,0,10),tower(-25,0,12),tower(7,0,15),tower(40,0,18)]
  const street=paving(), canopy=pavilion(), planting=[]
  for(let z=-112;z<54;z+=5){
    if(z>=-16&&z<-5)continue
    for(const side of [-1,1]){
      const x=gardenAxis(z)
      // Leave the pavilion and the glazed street corner clear.
      if((z>=-98||side<0)&&z!==-2&&(z+112)%10===0){
        planting.push({x:x+side*4.9,z,mesh:tree(x+side*4.9,z,7+Math.sin(z)*1.5,z*side)})
      }
      planting.push({x:x+side*2.6,z,mesh:lights(x+side*2.6,z)})
    }
  }
  return {near,far,street,canopy,planting}
}

// A rectilinear camera keeps the verticals parallel. Clip segments crossing
// the eye plane before projection so a passing lamp cannot streak across the view.
export function createWalk(canvas,stills){
  const ctx=canvas.getContext('2d',{alpha:false})
  let scene,width,height,registration,last=-1,pen
  let X,Y,Z,sin,cos,F,cx,cy
  const near=.28
  function resize(){
    width=canvas.clientWidth
    height=canvas.clientHeight
    const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(3000000/(width*height)))
    if(ctx&&width&&height){
      canvas.width=Math.round(width*scale)
      canvas.height=Math.round(height*scale)
      ctx.setTransform(scale,0,0,scale,0,0)
      ctx.lineJoin='round'
      pen=Math.min(1.35,Math.max(.92,width/1440))
    }
    registration=views.map((view,i)=>{
      const img=stills[i], ratio=Number(img.getAttribute('width'))/Number(img.getAttribute('height'))
      const w=Math.max(width,height*ratio), h=w/ratio
      const [u,v]=view.crop
      img.style.objectPosition=u*100+'% '+v*100+'%'
      return {x:w*.5+(width-w)*u,y:h*view.horizon+(height-h)*v,f:w*view.f}
    })
    last=-1
  }
  function camera(leg,t){
    const from=views[leg],to=views[leg+1],a=registration[leg],b=registration[leg+1]
    Z=mix(from.z,to.z,t)
    X=leg?mix(from.x,to.x,t):gardenAxis(Z)
    Y=mix(from.y,to.y,t)
    const yaw=leg?mix(from.yaw,to.yaw,t):
      from.yaw-18*ease(t,0,.13)+34*ease(t,.12,.34)-26*ease(t,.43,.89)
    sin=Math.sin(yaw*radians)
    cos=Math.cos(yaw*radians)
    cx=mix(a.x,b.x,t)
    cy=mix(a.y,b.y,t)
    F=mix(a.f,b.f,t)
  }
  function depth(x,z){return (x-X)*sin+(z-Z)*cos}
  function pixelX(x,z,d){return cx+F*((x-X)*cos-(z-Z)*sin)/d}
  function segment(a,b){
    let d=depth(a[0],a[2]), e=depth(b[0],b[2])
    if(d<=near&&e<=near)return
    if(d<near||e<near){
      const cut=(near-d)/(e-d)
      const point=[mix(a[0],b[0],cut),mix(a[1],b[1],cut),mix(a[2],b[2],cut)]
      if(d<near){a=point;d=near}else{b=point;e=near}
    }
    const x0=pixelX(a[0],a[2],d), x1=pixelX(b[0],b[2],e)
    if((x0<0&&x1<0)||(x0>width&&x1>width))return
    const y0=cy-F*(a[1]-Y)/d,y1=cy-F*(b[1]-Y)/e
    if((y0<0&&y1<0)||(y0>height&&y1>height))return
    ctx.moveTo(x0,y0)
    ctx.lineTo(x1,y1)
  }
  function paint(mesh,opacity=1){
    if(opacity<.01)return
    ctx.globalAlpha=opacity
    if(mesh.contour){
      ctx.beginPath()
      let left=Infinity, right=-Infinity
      for(const [x,y,z] of mesh.contour){
        const d=Math.max(near,depth(x,z)),u=pixelX(x,z,d)
        left=Math.min(u,left)
        right=Math.max(u,right)
        ctx.lineTo(u,cy-F*(y-Y)/d)
      }
      if(left>width||right<0)return
      ctx.fill()
    }
    mesh.edges.forEach((edges,i)=>{
      if(!edges.length)return
      ctx.beginPath()
      ctx.strokeStyle=pens[i][0]
      ctx.lineWidth=pens[i][1]*pen
      for(let j=0;j<edges.length;j+=2)segment(edges[j],edges[j+1])
      ctx.stroke()
    })
  }
  function drawTower(tower){
    if(X<tower.left)paint(tower.west)
    if(X>tower.right)paint(tower.east)
    paint(tower.front)
  }
  function draw(leg,t){
    camera(leg,t)
    ctx.fillStyle='#181916'
    ctx.globalAlpha=1
    ctx.fillRect(0,0,width,height)
    paint(scene.street)
    scene.far.forEach(drawTower)
    scene.near.forEach(drawTower)
    for(let i=scene.planting.length-1;i>=0;i--){
      const {x,z,mesh}=scene.planting[i]
      const d=depth(x,z)
      if(d<1||d>88)continue
      if(Math.abs(pixelX(x,z,d)-width/2)>width/2+F*3/d)continue
      paint(mesh,ease(d,1,5)*(1-ease(d,35,88)))
    }
    const pavilionOpacity=1-ease(Z,-111,-104)
    if(pavilionOpacity>0)for(const mesh of scene.canopy)paint(mesh,pavilionOpacity)
  }
  function show(leg,t,opacity) {
    canvas.style.opacity=opacity
    if(!ctx||!opacity||!width||!height||last===leg+t)return
    if(!scene)scene=neighbourhood()
    draw(leg,t)
    last=leg+t
  }
  return {available:!!ctx,resize,show}
}
