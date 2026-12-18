// World coordinates are in metres. The street and room share the same glazing at Z = 0.
export function createFlight(scene, canvas, ctx) {
  const paper = '#ffffff', ink = '#181916'
  const PI=Math.PI, TAU=2*PI, {sin,cos,min,max,abs,hypot,sqrt}=Math;
  const clamp=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>(t=clamp(t),t*t*(3-2*t)), step=(a,b,t)=>ease((t-a)/(b-a));
  const frac=x=>x-Math.floor(x);
  const rand=n=>frac(sin(n*357.2355+14.276)*67457.375);
  const xyz=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
  let W,H,dpr,T,X,Y,Z,CX,CY,F,sy,cy,sp,cp,angle,room,near=.026,alpha=1,pen=1;
  function resize(){
    W=scene.clientWidth;H=scene.clientHeight;
    dpr=min(window.devicePixelRatio||1,1.75,Math.max(1,Math.sqrt(3200000/(W*H))));
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineJoin='round';ctx.lineCap='round';
    ctx.strokeStyle=ink;pen=Math.max(.82,Math.min(1.22,W/1420));
  }
  // Cubic Hermite interpolation with monotone slopes keeps the flight reversible.
  function sample(path,t,col){
   let i=0;while(i<path.length-2&&t>path[i+1][0])i++;
   const a=path[i],b=path[i+1],dt=b[0]-a[0],u=clamp((t-a[0])/dt);
   const slope=j=>(path[j+1][col]-path[j][col])/(path[j+1][0]-path[j][0]);
   function tangent(j){
     if(!j||j===path.length-1)return 0;
     let m=slope(j-1),n=slope(j);
     return m*n>0?2*m*n/(m+n):0;
   }
   return mix(a[col],b[col],ease(u))+u*(1-u)*dt*((1-u)*tangent(i)-u*tangent(i+1));
  }
  // Progress, position, yaw, pitch. No cut when crossing the glazing at Z=0.
  const fly=[
   [0,-54,19,-49,45,-15.8],
   [.09,-42,10.6,-40,42,-12.6],
   [.185,-27,1.2,-28,38,-3.3],
   [.258,-16,-2.1,-19.8,31,5.7],
   [.34,-6.8,-1.2,-13,23.5,10.7],
   [.415,-2.55,.29,-7,17,9.3],
   [.48,-.89,1.18,-3.65,11.8,5.4],
   [.54,-.27,1.54,-1.35,7,1.7],
   [.585,-.08,1.59,0,4,.1],
   [.628,.025,1.57,1.42,11,-2.4],
   [.687,-.19,1.51,2.89,54,-4.4],
   [.735,-.39,1.55,3.99,111,-3.5],
   [.795,-.21,1.785,4.87,165,-.95],
   [.844,0,1.89,5.12,180,0],
   [1,0,1.92,5.36,180,0]
  ];
  function camera(t){
   const g=c=>sample(fly,t,c);X=g(1);Y=g(2);Z=g(3);
   angle=g(4)*PI/180;const pitch=g(5)*PI/180;
   cy=cos(angle);sy=sin(angle);cp=cos(pitch);sp=sin(pitch);
   room=step(.525,.823,t);
   const vertical=step(.86,.5,W/H);
   const outsideF=min(.696*H,(.56+vertical*.136)*W);
   F=mix(outsideF,min(.737*H,.715*W),step(.4,.854,t))*(1-.18*step(.615,.715,t)*(1-step(.72,.814,t)));
   F*=1+vertical*.12*step(.24,.45,t);
   CX=W*.5;CY=H*mix(.488,.50,room);
  }
  function eye(a){
   const x=a[0]-X,y=a[1]-Y,z=a[2]-Z,d=x*sy+z*cy;
   return [cy*x-sy*z,y*cp-d*sp,y*sp+d*cp]
  }
  function pixel(a){const s=F/a[2];return[CX+s*a[0],CY-s*a[1]]}
  function edge(a,b){return xyz(a,b,(near-a[2])/(b[2]-a[2]))}
  function visible(p,q){return !(p[0]<-2&&q[0]<-2||p[0]>W+2&&q[0]>W+2||p[1]<-2&&q[1]<-2||p[1]>H+2&&q[1]>H+2)}
  function dash2(p,q,op,w=1,color=ink){
   if(op<.003||!visible(p,q))return;
   ctx.globalAlpha=min(1,op*alpha);ctx.lineWidth=w*pen;ctx.strokeStyle=color;
   ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke()
  }
  function seg(a,b,op=.55,w=1){
   let p=eye(a),q=eye(b);if(p[2]<near&&q[2]<near)return;
   if(p[2]<near)p=edge(p,q);else if(q[2]<near)q=edge(q,p);
   dash2(pixel(p),pixel(q),op,w)
  }
  function chain(points,op=.55,w=1,closed=false){
   if(op<.003)return;
   let last=eye(points[0]),lift=true;
   ctx.globalAlpha=min(1,op*alpha);ctx.lineWidth=w*pen;ctx.strokeStyle=ink;ctx.beginPath();
   for(let i=1;i<points.length+(closed?1:0);i++){
     const cur=eye(points[i%points.length]);
     if(last[2]>=near||cur[2]>=near){
       const u=pixel(last[2]<near?edge(last,cur):last),v=pixel(cur[2]<near?edge(cur,last):cur);
       if(visible(u,v)){
         if(lift||last[2]<near)ctx.moveTo(u[0],u[1]);
         ctx.lineTo(v[0],v[1]);lift=false;
       }else lift=true;
     }else lift=true;
     last=cur;
   }
   ctx.stroke()
  }
  function polyPath(points){
   let a=eye(points[points.length-1]),v=[];
   for(const point of points){
    const b=eye(point);
    if((b[2]<near)!==(a[2]<near))v.push(pixel(edge(a,b)));
    if(b[2]>=near)v.push(pixel(b));a=b;
   }
   if(v.length<3)return false;
   ctx.beginPath();for(let i=0;i<v.length;i++)i?ctx.lineTo(...v[i]):ctx.moveTo(...v[i]);ctx.closePath();return true
  }
  function face(P,op=0,w=1,fill=paper){
   if(fill&&polyPath(P)){ctx.globalAlpha=1;ctx.fillStyle=fill;ctx.fill()}
   if(op)chain(P,op,w,true)
  }
  function dot(a,r=1.45,op=.65){
   const e=eye(a);if(e[2]<near)return;
   const [x,y]=pixel(e);if(x<0||x>W||y<0||y>H)return;
   ctx.fillStyle=ink;ctx.globalAlpha=op*alpha;ctx.beginPath();ctx.arc(x,y,r*pen,0,TAU);ctx.fill()
  }
  const front=(x,y,r,h,z)=>[[x,y,z],[r,y,z],[r,h,z],[x,h,z]],
   side=(x,y,z,h,d)=>[[x,y,z],[x,y,d],[x,h,d],[x,h,z]],
   flat=(x,y,z,r,d)=>[[x,y,z],[r,y,z],[r,y,d],[x,y,d]];
  function box(x,y,z,r,h,d,op=.54,w=1){
   const planes=[];
   if(X<x||X>r)planes.push(side(X<x?x:r,y,z,h,d));
   if(Z<z||Z>d)planes.push(front(x,y,r,h,Z<z?z:d));
   if(Y>h||Y<y)planes.push(flat(x,Y>h?h:y,z,r,d));
   for(const q of planes)face(q,op,w)
  }
  function ring(x,y,z,a,b,op=.5,w=1,fill=null,axis=0,n=28){
   let P=[];for(let i=0;i<n;i++){let c=cos(TAU*i/n)*a,s=sin(TAU*i/n)*b;
   P.push(axis===0?[x+c,y,z+s]:axis===1?[x+c,y+s,z]:[x,y+s,z+c])}
   face(P,op,w,fill)
  }
  // A dark short stroke runs along the faint underlying line, like graphite.
  function trace(points,t,op=.9,w=1.32,tail=.21,permanent=.38){
   if(t<=0)return;
   let length=0,steps=[0];
   for(let i=1;i<points.length;i++){
    const p=points[i-1],q=points[i];length+=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);steps.push(length)
   }
   const end=t*length,head=clamp(t),fade=1-step(1,1+tail,t);
   for(let i=1;i<points.length;i++){
     let l=steps[i-1],r=steps[i],d=r-l;if(l>end||!d)break;
     const a=points[i-1],b=points[i],to=xyz(a,b,clamp((end-l)/d));
     if(permanent>0)seg(a,to,op*permanent,w*.79);
     if(r<end-tail*length)continue;
     seg(xyz(a,b,clamp((end-tail*length-l)/d)),to,op*fade,w);
     if(r>=end&&t<=1)dot(to,w*1.14,op*.86)
   }
  }
  function glint(P,phase,s=.16,w=1.25){
   const t=frac(T*3.45+phase);
   if(t<.68)trace(P,t*1.93,.89,w,s,0)
  }

  // Street, perimeter blocks and the recessed upper storey
  const G=-12.8,L=-1.12,R=1.12,B=.43,U=2.77;
  function tree(x,y,z,h,seed,op){
   const k=rand(seed)*.32+.88;
   const point=(u,v)=>[x+h*u*cy,y+h*v,z-h*u*sy];
   const trunk=[point(0,0),point(.003,.34),point(-.018,.54),point(.012,.83)];
   chain(trunk,op*.86,.92);chain([point(-.014,0),point(-.012,.3),point(-.1,.52)],op*.6,.8);
   for(let i=0;i<7;i++){
    const side=i%2?1:-1,b=.29+.061*i,r=(.135+.1*rand(seed+i))*side;
    chain([point(-.008,b),point(r*.58,b+.09),point(r*.86,b+.17),point(r,b+.234)],op*.49,.78);
   }
   for(let i=0;i<4;i++){
     const off=i===0?0:cos(2.1*i+seed)*.117,up=i===0?.73:.687+sin(2.1*i+seed)*.111;
     const a=i?.15:.25,b=i?.19:.317;
     let line=[];
     for(let j=0;j<=54;j++){
       let t=j/54*TAU+seed*3,
         rad=k*(.92+.065*cos(t*7+seed)+.052*sin(t*13+i)+.06*rand(seed+j+i*11));
       line.push(point(off+a*rad*cos(t),up+b*rad*sin(t)));
       if((j+seed*7)%17===0||j===54){chain(line,op*(i?.33:.69),.76);line=[]}
     }
   }
  }
  function neighbor(x,z,w,d,h,opacity,bays=5){
   const r=x+w,f=z+d,t=G+h;
   box(x,G,z,r,t,f,opacity,.95);
   if(Y>t){face(flat(x+.52,t+.04,z+.52,r-.52,f-.52),opacity*.6,.72,null);
     box(x+w*.2,t,z+d*.33,x+w*.47,t+.95,z+d*.56,opacity*.7,.78)}
   for(const k of [0,1]){
    const frontView=k===0,offset=frontView?(Z<z?z:f):(X<x?x:r);
    if(frontView&&Z>=z&&Z<=f||!frontView&&X>=x&&X<=r)continue;
    const p=(u,v)=>frontView?[x+u*w,v,offset]:[offset,v,z+u*d];
    seg(p(0,t-.65),p(1,t-.65),opacity*.73,.82);
    for(let i=1;i<bays;i++)seg(p(i/bays,G+.15),p(i/bays,t-1.6),opacity*.63,.78);
    for(let i=1;i<Math.floor(h/3.2);i++)seg(p(.02,G+i*3.2),p(.98,G+i*3.2),opacity*.48,.72);
    for(let j=0;j<bays;j+=2){
      let u=(j+.37)/bays;
      chain([p(u,G+.45),p(u,t-1.68),p(u+.36/bays,t-1.68)],opacity*.56,.75)
    }
   }
  }
  function street(){
   let fade=1-step(.306,.455,T);
   if(fade<.005)return;
   alpha=fade;
   // two orthogonal streets with different line weights for curbs and lot lines
   for(const x of [-35,-31,-29.85,-28.9,-22.2,-16.3,-15.9,-13.6,-12.1,-10.7]){
     let a=[x,G,-58],b=[x,G,142];
     seg(a,b,x===-16.3||x===-29.85?.6:.28,x===-16.3?1.12:.85);
     if(x===-13.6||x===-28.9||x===-16.3)glint([[x,G,-16],[x,G,28]],x*.31,.142,1.35);
   }
   for(const z of [-19.5,-17.4,-15.8,-7.2,-6.84,-5.6,-3.3,-1.7])seg([-12,G,z],[90,G,z],z===-7.2?.62:.35,.9);
   glint([[-12,G,-7.2],[21,G,-7.2],[42,G,-7.2]],.84,.12,1.47);
   for(let z=-49;z<76;z+=7)seg([-23.2,G,z],[-23.2,G,z+3.1],.46,.86);
   for(let x=-13;x<68;x+=6)seg([x,G,-11.5],[x+2.9,G,-11.5],.4,.84);
   for(let x=-14;x<36;x+=4)seg([x,G,-6.85],[x,G,-1.7],.19,.74);
   for(let z=-4;z<56;z+=4)seg([-16.3,G,z],[-9,G,z],.17,.7);
   for(let i=0;i<9;i++){
     const u=-28+i*1.35;
     seg([u,G,-5.5],[u,G,-2.1],.35,1.3);
     seg([u+.54,G,-5.5],[u+.54,G,-2.1],.23,.86);
   }
   // Blocks staggered along both axes frame the corner, without hiding it.
   const blocks=[
    [-88,103,23,14,30,.15],[-52,96,23,16,19,.14],[-22,109,32,14,24,.15],
    [27,95,20,19,30,.15],[45,80,40,12,22,.15],[74,42,18,16,22,.14],
    [102,-20,17,18,29,.12],[78,-34,18,31,21,.19],[66,-10,11,26,27,.21],
    [-48,62,18,17,25,.23],[-63,30,27,17,19,.23],
    [-9,65,21,24,24,.26],[-11,40,13,16,16.3,.35],[4,38,22,17,24,.32],
    [27,17,27,12,18.3,.31],[39,-1.4,17,17,23,.4],[20,-.35,15,24,16,.43],
    [10,1.8,8,19,19.2,.46],[24,-34,26,12,11.1,.23],
    [-50,2,17,22,13,.29]
   ];
   blocks.sort((a,b)=>hypot(X-b[0]-b[2]*.5,Z-b[1]-b[3]*.5)-hypot(X-a[0]-a[2]*.5,Z-a[1]-a[3]*.5));
   for(const b of blocks)neighbor(...b);
   for(const pt of [[-16.3,G,-6.84],[-12,G,-7.2],[-29.85,G,-6.84],[10,G,-7.2]])dot(pt,1.42,.59);
   for(let i=0;i<8;i++)tree(-31.2,G,7+i*7,6+rand(i)*2,42+i,.31);
   alpha=1
  }
  function nearStreet(){
   if(T>.412)return;
   alpha=1-step(.298,.412,T);
   for(let i=0;i<6;i++)tree(-12.2,G,2+i*6,5.7+rand(75+i)*2.1,50+i,.54);
   for(let i=0;i<6;i++)tree(-7.5+i*5.7,G,-4,4.35+rand(i+9)*2.36,88+i,.53);
   for(let i=0;i<4;i++){
    let z=-3+i*11;
    chain([[-15.3,G,z],[-15.3,G+5.8,z],[-16.1,G+6.24,z],[-17.85,G+6.24,z]],.6,1);
    seg([-17.85,G+6.24,z],[-17.13,G+6.24,z],.62,1.83);
   }
   alpha=1
  }
  function aperture(a,b,c,d,p,op,detail,i){
   const P=(u,v,w=0)=>p(u,v,w);
   const frame=(m,w=0)=>[P(a+m,b+m,w),P(c-m,b+m,w),P(c-m,d-m,w),P(a+m,d-m,w)];
   const contour=frame(0);
   chain(contour,op,.95,true);
   if(detail>.012){
    const inset=frame(.07,.16);
    chain(inset,op*detail*.82,.79,true);
    for(let j=0;j<4;j++)seg(inset[j],contour[j],op*detail*.64,.77);
   }
   if(c-a>1.3)seg(P(a+(c-a)*.64,b+.05,.16),P(a+(c-a)*.64,d-.05,.16),op*(.27+.38*step(.05,.248,T)),.84);
   if(i%4!==0)seg(P(a,d-.33,.12),P(c,d-.33,.12),op*(.37+.28*step(.05,.248,T)),.88);
   if(i%5===1)seg(P(a,b),P(c,b),op*.46,1.42);
   if(i%3===0)glint(contour,i*.2743,.204,1.34)
  }
  function building(){
   const x0=-8.55,x1=8.55,end=23.8,bays=[[-7.45,1.85],[-5.69,.75],[-3.39,1.78],[0,2.24],[2.43,.86],[4.72,1.92],[7.24,1.53]];
   let detail=step(.16,.39,T);
   const p=(x,y,z=0)=>[x,y,z],q=(u,y,v=0)=>[x0+v,y,u];
   // Roof and setback.
   if(Y>6.4){
     face(flat(x0,6.4,0,x1,end),.64,1.1);
     face(flat(x0+.24,6.41,.23,x1-.24,end-.24),.32,.82,null)
   }
   if(X<x0+.98||Y>6.4||Z<0){
     box(x0+.98,6.4,1.3,x1-.42,9.56,end-1.3,.69,1.08);
     if(Y>9.56){
      face(flat(x0+1.23,9.56,1.53,x1-.7,end-1.53),.31,.78,null);
      box(-4,9.57,9,1,10.36,14,.44,.95)
     }
     for(let i=0;i<6;i++){
       let u=-7.19+i*2.7;
       aperture(u,6.51,u+1.39,8.98,(x,y,z)=>[x,y,1.3+z],.49,.22,i);
     }
     if(X<x0+.98)for(let i=0;i<8;i++)aperture(1.7+i*2.59,6.5,2.98+i*2.59,8.98,(u,y,w)=>[x0+.98+w,y,u],.41,.2,i+1)
   }
   if(X<x0){
     face(side(x0,G,0,6.4,end),.72,1.12);
     for(let n=-4;n<2;n++){
      let y=n*3.2;
      for(let i=0;i<9;i++){
        const u=.25+i*2.6;
        aperture(u,y+.43,u+(i%3===1?.83:1.75),y+2.77,q,.46,detail,n*9+i+47)
      }
     }
     for(const y of [G+.33,-9.6,6.15])seg(q(0,y),q(end,y),.6,.94)
     chain([q(0,7.23),q(end,7.23),q(end,6.4)],.45,.87);
     for(let a=0;a<end;a+=2.6)seg(q(a,6.4),q(a,7.23),.32,.84);
     glint([q(end,6.4),q(0,6.4),q(0,G)],.36,.18);
   }
   // The front plane has a true opening. Only its four spandrels are opaque.
   face(front(x0,G,x1,6.4,0));
   chain(front(x0,G,x1,6.4,0),.75,1.13,true);
   for(const y of [G+.33,-9.6,6.17])seg(p(x0,y),p(x1,y),.58,.96);
   seg(p(x0,7.23),p(x1,7.23),.47,.84);
   for(let a=x0;a<=x1+.1;a+=2.85)seg(p(a,6.4),p(a,7.23),.36,.78);
   const through=front(L,B,R,U,0);
   if(T>.26){
     ctx.save();if(polyPath(through)){ctx.clip();ctx.fillStyle=paper;ctx.globalAlpha=1;ctx.fillRect(0,0,W,H);
       alpha=step(.26,.425,T);
       inside();alpha=1;
     }ctx.restore()
   }
   for(let n=-4;n<2;n++){
     const y=n*3.2;
     for(let i=0;i<bays.length;i++){
      if(i===3&&n===0)continue;
      const [u,w]=bays[i],a=u-w*.5,b=y+(n===-4?.1:.43),c=u+w*.5,d=y+2.77;
      aperture(a,b,c,d,p,.61,detail,31+n*7+i);
      if(n===-4&&w>1.25)seg(p(u,b),p(u,d),.48,.9)
     }
   }
   for(const x of [-6.33,-4.76,-1.77,1.67,3.55,5.97]){
    seg([x,G,0],[x,6.38,0],.115,.75);
    if(detail>.4)seg([x+.065,G,0],[x+.065,6.38,0],.085*detail,.7)
   }
   for(const y of [-6.4,-3.2,0,3.2])seg(p(x0,y),p(x1,y),.13*detail,.8);
   for(const x of [x0,x1]){
    seg(p(x,6.4),p(x-.0,7.23),.45,.91);dot(p(x,6.4),1.28,.6)
   }
   glint([p(x1,6.4),p(x0,6.4),p(x0,G)],.065,.16,1.48);
   glint([p(x0,G),p(x1,G),p(x1,6.4)],.538,.17,1.21);
   // reveal depth and mullions around the camera's passage
   windowFrame(false);
  }

  // The inner and outer reveals belong to the same window.
  const A=2.76,D=6.9,C=3.12,J=.385;
  function windowFrame(interior){
   const z=interior?J:0,s=interior?.243:.145,back=interior?.145:.243;
   const outer=front(L,B,R,U,z),inner=front(L+.068,B+.07,R-.068,U-.072,s);
   if(!interior&&T<.175){chain(outer,.79,1.08,true);seg([.37,B,0],[.37,U,0],.49,.89);return}
   // Jambs outside the glass, a high transom and the two leaves.
   for(let i=0;i<4;i++){
     let j=(i+1)%4;face([outer[i],outer[j],inner[j],inner[i]],.58,.85);
   }
   chain(outer,.86,1.15,true);chain(inner,.72,1.03,true);
   const f=front(L+.122,B+.124,R-.122,U-.124,s);
   chain(f,.58,.86,true);
   for(const x of [.36,.439]){
     seg([x,B+.124,s],[x,U-.124,s],.79,.98);
     seg([x,B+.124,s],[x,B+.124,back],.37,.78);
   }
   face(front(.362,B+.124,.439,U-.124,s),.47,.85);
   face(front(L+.12,2.351,R-.12,2.403,s),.61,.94);
   if(T>.322){
    chain(front(L+.16,B+.16,.32,2.315,s),.47,.82,true);
    chain(front(.477,B+.16,R-.165,2.315,s),.42,.84,true);
    const x=.344,y=1.46;
    if(interior)chain([[x,y,s],[x,y,s+.038],[x-.10,y,s+.038]],.73,1.72);
    for(const yy of [.82,2.04])seg([L+.103,yy,s],[L+.103,yy+.097,s],.78,1.58);
   }
   if(!interior){
     glint([outer[3],outer[2],outer[1],outer[0],outer[3]],.3,.14,1.48);
     for(const a of outer)dot(a,1.27,.64);
   }else box(L-.085,B-.045,.242,R+.085,B,J+.143,.6,.93)
  }
  function beyond(){
   // View towards the other side of the street
   let save=alpha;alpha*=.57;
   const far=[[-36,-42,10,6,26],[-25,-42,8,7,31],[-16,-39,8,7,23],[-7,-39,17,7,25],[8,-35,15,7,29],[25,-41,18,8,21],[-15,-24,8,6,18.3],[6,-26,13,5,16.3],[-4,-27,8,7,14.4]];
   for(const b of far)neighbor(...b,.32,5);
   tree(-3.1,-3.9,-12,6.3,25,.45);tree(3.8,-4.9,-11,6.8,96,.44);
   alpha=save
  }
  function plant(x,z,h=1.25){
   const v=h*.226,a=v*.59;
   const p=(u,y,w=0)=>[x+u*h,y*h,z+w*h];
   const pot=[p(-.092,0),p(.092,0),p(.13,.225),p(-.13,.225)];
   face(pot,.6,.94);ring(x,v,z,a,a,.58,.86,paper);
   ring(x,v+.001,z,a*.82,a*.82,.29,.74);
   for(let i=0;i<5;i++){
     const k=i===0?0:(i%2?-1:1)*(.055+i*.037),high=1-.057*i;
     const o=rand(i+27)*.1-.05;
     const stalk=[p(0,.222),p(.01,.39),p(k*.7,.61,o*.52),p(k,high,o)];
     chain(stalk,.68,.97);
     for(let j=0;j<4;j++){
      const start=xyz(stalk[2],stalk[3],j*.25);
      const dir=(j+i)%2?1:-1,l=h*(.049+rand(i*6+j)*.10);
      const end=[start[0]+l*dir,start[1]+l*(.75-j*.11),start[2]+l*.56];
      const leaf=[];for(let m=0;m<14;m++){
       const a=m*TAU/14,u=(1-cos(a))/2;let pt=xyz(start,end,u);
       pt[1]+=(sin(a)*.152+sin(PI*u)*.195)*l;pt[0]-=sin(a)*l*.13;leaf.push(pt)
      }face(leaf,.49,.8,paper)
     }
   }
  }
  function radiator(){
   box(-.91,.083,J+.065,.91,.32,J+.162,.66,.97);
   for(let i=0;i<22;i++){
     const x=-.887+i*.083;
     seg([x,.11,.548],[x,.295,.548],.33,.75)
   }
   seg([-.88,.295,.548],[.88,.295,.548],.49,.84);
   seg([.91,.26,.497],[1.04,.26,.497],.67,1.13);
   box(.969,.224,.463,1.067,.298,.536,.61,.8);
   for(const x of [-.74,.74])seg([x,.08,.51],[x,.023,.51],.57,1.6);
  }
  // Casework and furniture. The painter's order is sorted from the eye.
  function credenza(){
   for(let x of [-2.27,-.8])for(let z of [6.36,6.74])seg([x,0,z],[x,.18,z],.7,1.32);
   box(-2.39,.16,6.27,-.69,.75,6.82,.67,.98);
   for(let i=1;i<=3;i++)seg([-2.39+i*.425,.18,6.265],[-2.39+i*.425,.735,6.265],.39,.87);
   seg([-2.39,.698,6.261],[-.69,.698,6.261],.58,.93);
   for(let i=0;i<3;i++)box(-1.32+i*.02,.75+i*.045,6.38,-.88-i*.015,.795+i*.045,6.66,.47,.77);
   let x=-1.945;
   const vase=[[x-.077,.75,6.47],[x-.127,.84,6.47],[x-.099,.962,6.47],[x-.051,1,6.47],[x-.051,1.104,6.47],[x+.051,1.104,6.47],[x+.051,1,6.47],[x+.099,.962,6.47],[x+.127,.84,6.47],[x+.077,.75,6.47]];
   face(vase,.62,.9);ring(x,1.104,6.47,.051,.05,.6,.82);
   for(let i=-1;i<=1;i++)chain([[x,1.104,6.47],[x+.118*i,1.36,6.44],[x+.243*i,1.56-.065*i,6.4]],.53,.81)
  }
  function sofa(){
   const z0=1.9,z1=4.52;
   for(let z of [z0+.13,z1-.13])for(let x of [1.737,2.43])seg([x,.026,z],[x,.22,z],.75,1.68);
   box(1.63,.143,z0,2.56,.343,z1,.68,.99);
   box(2.33,.33,z0+.05,2.57,.82,z1-.05,.63,.95);
   const nearArm=Z<(z0+z1)/2?z0:z1-.148;
   const farArm=nearArm===z0?z1-.148:z0;
   box(1.61,.196,farArm,2.58,.65,farArm+.148,.71,.99);
   const order=Z>(z0+z1)/2?[0,1,2]:[2,1,0];
   for(const i of order){
    let a=z0+.158+i*.77,b=a+.751;
    const section=z=>[[2.045,.39,z],[2.256,.414,z],[2.462,.948,z],[2.29,.975,z],[2.245,.931,z]];
    const u=section(a),v=section(b);
    face([u[4],u[0],v[0],v[4]],.55,.97);face([u[2],u[3],v[3],v[2]],.48,.93);
    face([u[3],u[4],v[4],v[3]],.54,.86);if(Z<a||Z>b)face(Z<a?u:v,.6,.88);
    box(1.613,.34,a,2.141,.465,b,.52,.9);
    seg([1.62,.438,a],[1.62,.438,b],.31,.76)
   }
   box(1.61,.196,nearArm,2.58,.65,nearArm+.148,.71,.99)
  }
  function coffee(){
   const prevX=X; X-=.357;
   for(const x of [.013,.906])for(const z of [2.774,3.396])seg([x,.01,z],[x,.356,z],.68,1.32);
   box(-.067,.34,2.674,.99,.39,3.493,.71,.98);
   box(.22,.39,2.88,.602,.43,3.151,.57,.84);
   box(.244,.43,2.909,.584,.46,3.123,.43,.83);
   ring(.741,.391,3.236,.071,.071,.57,.86);
   for(let x of [.67,.812])seg([x,.39,3.236],[x,.541,3.236],.52,.86);
   ring(.741,.541,3.236,.071,.071,.71,.91,paper); X=prevX
  }
  function bench(){
   for(const z of [1.1,2.44])for(const x of [-2.51,-2.16])seg([x,.02,z],[x,.43,z],.72,1.56);
   box(-2.59,.377,.99,-2.055,.46,2.57,.66,.95);
   for(let i=0;i<3;i++)box(-2.43,.46+i*.047,1.274,-2.17,.507+i*.047,1.64,.45,.79)
  }
  function lamp(){
   const x=1.971,z=1.28;
   ring(x,.025,z,.21,.21,.64,1,paper);seg([x,.028,z],[x,1.72,z],.79,1.43);
   ring(x,1.435,z,.284,.284,.63,1,paper);
   const p=(u,y)=>[x+u*cy,y,z-u*sy];
   face([p(-.284,1.435),p(-.178,1.783),p(.178,1.783),p(.284,1.435)],.66,1);
   ring(x,1.783,z,.178,.178,.63,.92,paper)
  }
  function roomArt(){
   // a spare print, casting its frame outline onto the side wall
   face(side(A-.023,1.27,2.38,2.42,4.14),.57,.92);
   face(side(A-.031,1.32,2.436,2.37,4.084),.27,.78,null);
   const p=(z,y)=>[A-.04,y,z];
   chain([p(2.665,1.475),p(2.665,1.84),p(3.04,2.19),p(3.04,1.475),p(3.8,1.475),p(3.8,2.185)],.57,.95);
   let arc=[];for(let i=0;i<=36;i++)arc.push(p(3.418+.38*cos(i*PI/36),1.81+.38*sin(i*PI/36)));
   chain(arc,.62,.92);seg(p(3.04,1.81),p(3.8,1.81),.57,.93);
   for(let i=0;i<8;i++)seg(p(3.062+.048*i,1.48),p(3.062+.048*i,1.803),.22,.78)
  }
  function backWall(){
   face(front(-A,0,A,C,D),.55,.96);
   const a=.53,b=1.72;
   face(front(a,0,b,2.406,D-.02),.72,1);
   face(front(a+.065,.01,b-.065,2.34,D-.047),.57,.94);
   seg([a+.156,1.072,D-.058],[a+.156,.953,D-.058],.53,1.05);
   seg([a+.156,1.038,D-.117],[a+.307,1.038,D-.117],.76,1.61);
   for(const pair of [[-A,a],[b,A]])seg([pair[0],.088,D],[pair[1],.088,D],.53,.85);
   // Flush portal and a pair of tall panels
   for(const x of [-2.205,-1.565,-.925,-.285])seg([x,0,D],[x,C,D],.24,.81);
   face(front(1.89,.978,2.03,1.119,D-.021),.62,.91);
   seg([1.96,.98,D-.024],[1.96,1.116,D-.024],.47,.77);
   credenza()
  }

  function ceiling(){
   for(const x of [-1.57,1.57])for(const z of [1.32,3.98,5.86]){
     ring(x,C-.012,z,.084,.084,.72,.92,paper);
     ring(x,C-.015,z,.057,.057,.49,.79)
   }
   for(const x of [-1.12,1.12]){
    face(flat(x-.424,C-.008,.842,x+.424,1.034),.64,.94);
    for(let i=0;i<3;i++)seg([x-.38,C-.014,.88+i*.049],[x+.38,C-.014,.88+i*.049],.49,.89)
   }
  }
  function sockets(){
   for(const s of [-1,1]){
    const x=s*2.35,z=J+.008;
    face(front(x-.147,.312,x+.147,.47,z),.7,.93);
    for(const off of [-.071,.071]){
     ring(x+off,.391,z+.005,.047,.047,.55,.88,null,1);
     for(const o of [-.016,.016])dot([x+off+o,.391,z+.005],.84,.63)
    }
   }
   face(front(-1.508,1.258,-1.332,1.43,J+.01),.68,.91);
   ring(-1.42,1.344,J+.012,.05,.05,.63,.94,null,1)
  }
  function systems(){
   if(T<=.817)return;
   const t=(T-.817)/.183;
   function route(P,st,dur,w=1.38,dark=.72){
     const f=(t-st)/dur;
     if(f<=0)return;
     chain(P,step(0,.35,f)*.147,.79);
     trace(P,f*1.12,.96,w,.145,dark);
     for(let i=1;i<P.length-1;i++)dot(P[i],1.21,.66*step((i-.37)/P.length,i/P.length,f));
     if(f>.93)glint(P,st+1.67,.105,w)
   }
   // Supply air from above the hall to two ceiling slots next to the window
   const y=C+.137;
   for(let s of [-1,1]){
     const u=s*1.12;
     for(let m of [-1,1]){
      let x=m*.079;
      const run=[[x,y,5.72],[x,y,2.147],[s*.166+x,y,1.99],[u-s*.155+x,y,1.99],[u+x,y,1.833],[u+x,y,1.169],[u+x,y-.033,.947],[u+x,C,.947]];
      route(run,.012+(s+1)*.025,.445,1.33,.68);
     }
     for(const z of [1.19,1.45,1.735]){
      seg([u-.083,y,z],[u+.083,y,z],.42*step(.22,.38,t),.97)
     }
     for(const x of [.35,.786])seg([s*x,y,1.91],[s*x,y,2.07],.45*step(.16,.33,t),.92);
   }
   // Junction boxes and vertical drops are aligned with the outlets.
   for(const s of [-1,1]){
    const x=s*2.35,y=C+.044;
    route([[x,y,5.57],[x,y,3.98],[x,y,1.32],[x,y,.223],[x,2.47,.223],[x,.398,.223],[x,.398,J]],.145+(s+1)*.048,.581,1.42,.66);
    route([[x,y,1.32],[s*1.57,y,1.32],[s*1.57,C,1.32]],.38,.19,1.17,.71);
    for(const z of [1.32,3.98]){
      let o=alpha;alpha*=step(.3,.48,t);
      box(x-.075,y-.023,z-.078,x+.075,y+.036,z+.078,.69,.97);
      alpha=o
    }
    route([[x,y,3.98],[s*1.57,y,3.98],[s*1.57,C,3.98]],.265,.215,1.23,.7);
   }
   route([[-2.35,C+.044,1.32],[-1.42,C+.044,1.32],[-1.42,C+.044,.174],[-1.42,1.344,.174],[-1.42,1.344,J]],.475,.286,1.25,.78);
   // Heating flow and return in the screed, behind the face of the room
   for(let j=0;j<2;j++){
    const h=-.035-.033*j,z=.682+j*.092,x=2.86+j*.075;
    const a=j?-.74:.74;
    route([[x,4.27,1.81],[x,h+.154,1.81],[x-.033,h+.051,1.78],[x-.12,h,1.726],[x-.29,h,z+.13],[x-.43,h,z],[a+.09,h,z],[a,h+.014,z-.037],[a,.021,.513],[a,.084,.513]],.49+j*.071,.374,1.57,.79)
   }
  }
  function inside(){
   const away=Z>0&&angle>1.49;
   const end=step(.803,.965,T);
   // Floor, ceiling and walls converge on the same vanishing point
   for(const x of [-A,A]){
    seg([x,0,J],[x,0,D],.82,1.16);
    seg([x,C,J],[x,C,D],.78,1.09);
    seg([x,.088,J],[x,.088,D],.49,.89);
    seg([x,C-.033,J],[x,C-.033,D],.19,.76);
   }
   for(let i=-6;i<=6;i++){
     const x=i*.42;
     seg([x,0,J],[x,0,D],.089,.78);
     const z=.9+.65*((i+6)%3);
     seg([x,0,z],[x+.42,0,z],.087,.78)
   }
   if(angle<2.1)backWall();
   if(away){
     face(front(-A,0,A,C,J),.79,1.13);
     seg([-A,.088,J],[A,.088,J],.49,.89);
     ctx.save();
     if(polyPath(front(L,B,R,U,J))){ctx.clip();beyond()}
     ctx.restore();
     windowFrame(true);radiator();sockets();
     for(const x of [-A,A])for(const y of [0,C])dot([x,y,J],1.29,.71);
     glint([[-A,C,3],[-A,C,J],[A,C,J],[A,C,3]],.142,.1,1.1)
   }
   ceiling();
   if(T<.73){glint([[-A,0,J],[-A,0,D],[-A,C,D],[A,C,D]],.016,.12,1.18);glint([[A,C,J],[A,C,D],[A,0,D],[A,0,J]],.322,.14,1.23)}
   roomArt();
   const shapes=[[2.15,3.24,sofa],[.55,3.1,coffee],[-2.26,1.81,bench],[-1.74,1.04,()=>plant(-1.74,1.04,1.405)],[1.97,1.28,lamp]];
   shapes.sort((a,b)=>((b[0]-a[0])*sy+(b[1]-a[1])*cy));
   const saved=alpha;
   for(const [x,z,draw] of shapes){
     if((x-X)*sy+(z-Z)*cy< -1.65)continue;
     alpha=saved*(1-.62*end);if(draw===coffee)alpha*=1-step(.69,.842,T);
     if(alpha>.004)draw()
   }
   alpha=saved;
   systems()
  }

  // Feather all four sides. The crop expands continuously into the whole room.
  function mist(){
   const approach=step(.02,.555,T),wide=step(.55,.831,T);
   const vert=step(.98,.52,W/H);
   const rx=mix(min(W*(.293+vert*.171+approach*.119),H*(.488+approach*.183)),W*.593,wide);
   const ry=mix(H*(.375+.043*approach+vert*.015),H*.719,wide);
   const midY=mix(CY,H*.49,wide);
   ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='destination-in';
   function mask(x1,y1,x2,y2,stops){
    let g=ctx.createLinearGradient(x1,y1,x2,y2);
    for(const [at,v] of stops)g.addColorStop(at,'rgba(0,0,0,'+v+')');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
   }
   const v=.155-.039*wide;
   mask(CX-rx,0,CX+rx,0,[[0,0],[v*.38,.21],[v,.85],[v*1.54,1],[1-v*1.54,1],[1-v,.85],[1-v*.38,.21],[1,0]]);
   mask(0,midY-ry,0,midY+ry,[[0,0],[.069,.38],[.174,1],[.81,1],[.925,.45],[1,0]]);
   ctx.save();ctx.translate(CX,midY);ctx.scale(rx,ry);
   const glow=ctx.createRadialGradient(0,0,.22,0,0,1.27);
   for(const [t,a] of [[0,1],[.34,1],[.59,.88],[.805,.43],[1,.005]])glow.addColorStop(t,'rgba(0,0,0,'+mix(a,1,wide)+')');
   ctx.fillStyle=glow;ctx.fillRect(-10,-10,20,20);ctx.restore();
   if(wide>.001){
     mask(0,0,W,0,[[0,1-.84*wide],[.081,1],[.92,1],[1,1-.84*wide]]);
     mask(0,0,0,H,[[0,1-.68*wide],[.06,1],[.86,1],[1,1-wide]]);
   }
   ctx.restore();
  }
  function draw(t){
   T=clamp(t);camera(T);alpha=1;ctx.clearRect(0,0,W,H);
   if(Z<0){street();building();nearStreet()}
   else inside();
   alpha=1;mist();
  }
  return {resize, draw}
}
