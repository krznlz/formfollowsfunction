// Coordinates are in the original 1144 × 845 site plan. All four views share
// these footprints. Heights and the utility routes illustrate the design stages.
const footprints = [
  [473,345,62,132,14], [536,326,160,58,10], [695,286,80,119,18],
  [775,251,160,56,10], [932,200,60,130,14],
  [513,604,62,151,14], [682,651,236,55,14]
]
const clamp = t => Math.max(0, Math.min(1,t))
function smooth(t) { t=clamp(t); return t*t*(3-2*t) }

export function planView(figure) {
  const canvas = figure.querySelector('canvas')
  const map = figure.querySelector('img')
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  let progress = 0, last = -1
  const dark = '#363935'
  const fine = '#85877e'
  const origin = [655,346]

  function line(points, color=dark, weight=1, fill=null) {
    ctx.beginPath()
    for (const [x,y] of points) ctx.lineTo(x,y)
    if (fill) { ctx.closePath(); ctx.fillStyle=fill; ctx.fill() }
    ctx.lineWidth=weight
    ctx.strokeStyle=color
    ctx.stroke()
  }
  function dot(x,y,r,fill) {
    ctx.beginPath()
    ctx.arc(x,y,r,0,Math.PI*2)
    ctx.fillStyle=fill
    ctx.fill()
    ctx.strokeStyle=dark
    ctx.lineWidth=.85
    ctx.stroke()
  }
  function measure(a,b,y,label) {
    line([[a,y],[b,y]],fine,.85)
    for (const x of [a,b]) {
      line([[x,y-6],[x,y+13]],fine,.75)
      line([[x-3,y+3],[x+3,y-3]],dark,1.3)
    }
    ctx.fillStyle=dark
    ctx.textAlign='center'
    ctx.font='5px Onest,sans-serif'
    ctx.fillText(label,(a+b)/2,y-3)
  }
  function plate([x,y,w,d,floors],height,sections,details) {
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(-.305)
    const v=floors*4.8*height, u=-v*.09
    const base=[[0,0],[w,0],[w,d],[0,d]]
    const top=base.map(([a,b])=>[a+u,b-v])
    if (height>0) {
      line([base[1],top[1],top[2],base[2]],dark,1.4,'#c7c8c2')
      line([base[2],top[2],top[3],base[3]],dark,1.4,'#ededeb')
      for(let f=1; f<floors; f++){
        const a=u*f/floors,b=-v*f/floors
        line([[a,d+b],[w+a,d+b],[w+a,b]],fine,.68)
      }
      for(let j=7;j<w;j+=8) line([[j,d],[j+u,d-v]],fine,.52)
      for(let j=7;j<d;j+=8) line([[w,j],[w+u,j-v]],fine,.52)
    }
    line(top,dark,1.7,'#fcfcfa')
    ctx.translate(u,-v)
    const narrow=d>w
    if(narrow){ctx.translate(w,0);ctx.rotate(Math.PI/2);[w,d]=[d,w]}
    ctx.globalAlpha*=sections
    const count=Math.round(w/24), bay=w/count
    ctx.strokeStyle=dark
    ctx.lineWidth=1.5
    ctx.strokeRect(3,3,w-6,d-6)
    for (let j=0;j<count;j++){
      const a=j*bay,b=a+bay
      const m=d/2
      line([[a,0],[a,d]],dark,1.55)
      for(const side of [1,-1]){
        const cy=m+side*4
        line([[a,cy],[a+5,cy]],dark,1.4)
        line([[a+10,cy],[b,cy]],dark,1.4)
        line([[b-8,cy],[b-8,cy+side*10],[b,cy+side*10]],dark,.95)
        ctx.save()
        ctx.globalAlpha*=details
        line([[a+5,cy],[a+5,cy+side*5]],dark,.8)
        ctx.beginPath()
        ctx.arc(a+5,cy,5,0,side*Math.PI/2,side<0)
        ctx.stroke()
        line([[a+5,side===1?d:0],[b-4,side===1?d:0]],'white',2)
        ctx.strokeStyle=fine
        ctx.lineWidth=.42
        ctx.strokeRect(b-6.5,cy+side*2,4.7,side*6.2)
        ctx.strokeRect(a+2,side>0?d-11:5,8,6)
        line([[a+4,side>0?d-11:5],[a+4,side>0?d-5:11]],fine,.4)
        ctx.restore()
      }
      if(j===Math.floor(count/2)){
        ctx.fillStyle='#f9f9f6'
        ctx.fillRect(a+.9,3.8,b-a-1.8,d-7.6)
        ctx.strokeStyle=dark
        ctx.lineWidth=1
        ctx.strokeRect(a+4,4,b-a-8,16)
        ctx.strokeRect(a+4,d-14,b-a-8,10)
        for(let k=1;k<10;k++)line([[a+4,4+k*1.6],[b-4,4+k*1.6]],fine,.48)
        line([[a+4,d-14],[b-4,d-4]],fine,.6)
        line([[a+4,d-4],[b-4,d-14]],fine,.6)
      }
    }
    ctx.globalAlpha*=details
    for (let j=0;j<count;j++){
      if(!narrow) measure(j*bay,(j+1)*bay,-10,'6 000')
      const a=j*bay
      if(narrow || a===0)continue
      line([[a,d],[a,d+16]],fine,.8)
      dot(a,d+20,4.2,'#fff')
      ctx.fillStyle=dark
      ctx.font='6px Onest,sans-serif'
      ctx.fillText(j,a,d+22)
    }
    ctx.restore()
  }

  function draw(p) {
    const zoom=smooth((p-1.08)/1.92)
    const rise=smooth(p/.84)*(1-smooth((p-1.05)/1.4))
    const plans=smooth((p-1.02)/.84)
    const finish=smooth((p-2.1)/.9)
    const networks=plans*(1-finish*.78)
    const scale=1+zoom*1.14+finish*.96
    const ratio=canvas.width/1144
    ctx.setTransform(1,0,0,1,0,0)
    ctx.clearRect(0,0,canvas.width,canvas.height)
    if (p===0) {map.style.transform='none';return}
    const cx=572+(origin[0]-572)*zoom,cy=431+(origin[1]-431)*zoom
    const tx=572-cx*scale, ty=338-cy*scale
    map.style.transformOrigin='0 0'
    map.style.transform='translate('+100*tx/1144+'%,'+100*(ty+93)/845+'%) scale('+scale+')'
    ctx.setTransform(ratio*scale,0,0,ratio*scale,ratio*tx,ratio*ty)
    ctx.fillStyle='rgba(255,255,255,'+(.66*smooth(p)+.21*finish)+')'
    ctx.fillRect(0,0,1144,845)
    ctx.globalAlpha=smooth(p/.68)
    line([[37,471],[1019,153],[1108,377],[889,442],[941,594],[552,768],[37,471]],'#af7770',1.2)
    if(networks>0){
      ctx.save()
      ctx.globalAlpha=networks
      const paths=[
        [[177,646],[363,592],[419,550],[568,503],[666,471],[717,455],[907,396],[972,376],[990,302]],
        [[568,503],[530,390]],[[667,471],[629,333]],[[776,437],[752,355]],
        [[864,410],[825,283]],[[566,505],[600,620],[714,586],[770,646]]
      ]
      for(const [color,off] of [['#ae4f3d',0],['#456d88',6],['#638869',12]]){
        ctx.save()
        ctx.translate(off*1.15,off)
        for(const points of paths){
          line(points,color,2.4)
          for(const [a,b] of points.slice(1,-1))dot(a,b,2.5,'white')
        }
        ctx.restore()
      }
      ctx.restore()
    }
    for (const block of footprints) plate(block,rise,plans,finish)
    const wedge=[[219,493],[342,444],[365,512],[331,571],[221,517]]
    const roof=wedge.map(([x,y])=>[x-26*rise,y-94*rise])
    for(let i=1;i<5;i++)line([wedge[i-1],wedge[i],roof[i],roof[i-1]],dark,1.3,i===2?'#cccfc8':'#e7e8e4')
    line(roof,dark,1.7,'#fafbf8')
    ctx.globalAlpha=1
  }
  return value=>{
    progress=Math.round(value*500)/500
    const width=Math.min(2100,Math.ceil(figure.clientWidth*Math.min(devicePixelRatio || 1,2)))
    if(!width || (last===progress && width===canvas.width))return
    if(canvas.width!==width){canvas.width=width;canvas.height=Math.round(width*400/668)}
    last=progress
    draw(progress)
  }
}
