// An axonometric street study. Project plans, elevations, dimension strings
// and window bays from the same model so both levels of detail register.
module.exports = function drawing(){
  const shell=[], fine=[], axes=[], levels=[]
  const project=([x,y,z=0])=>[800+x-y,50+.43*(x+y)-z].map(n=>Math.round(n*10)/10)
  const line=(layer,...points)=>layer.push('M'+points.map(pt=>project(pt).join(' ')).join('L'))
  const rect=(layer,x,y,w,d,h=0)=>line(layer,[x,y,h],[x+w,y,h],[x+w,y+d,h],[x,y+d,h],[x,y,h])
  function house(x,y,w,d,floors){
    const top=30*floors+8
    rect(shell,x,y,w,d,top)
    rect(fine,x+5,y+5,w-10,d-10,top)
    rect(fine,x+w*.4,y+d*.37,w*.2,d*.26,top)
    // The elevations use ten model units per metre.
    const [u,v]=project([x+w,y+d,top])
    levels.push('<path d="M'+u+' '+v+'l-6 -6m6 6l12 -12h64"/>'+
      '<text x="'+(u+14)+'" y="'+(v-16)+'">+'+(top/10).toFixed(3).replace('.',',')+'</text>')
    for(const across of [true,false]){
      const length=across?w:d
      const pt=(s,z)=>across?[x+s,y+d,z]:[x+w,y+s,z]
      const bays=Math.round(length/28), bay=length/bays
      line(shell,pt(0,top),pt(0,0),pt(length,0),pt(length,top))
      for(let j=0;j<=floors;j++){
        const h=j*30
        line(j===0||j===floors?shell:fine,pt(0,h),pt(length,h))
        if(j===floors)break
        for(let i=0;i<bays;i++){
          const a=(i+.22)*bay, b=(i+.78)*bay
          const sill=h+(j===0?0:7)
          line(fine,pt(a,sill),pt(a,h+24),pt(b,h+24),pt(b,sill),pt(a,sill))
          line(fine,pt((a+b)/2,sill),pt((a+b)/2,h+24))
          if(j===0||i%3===0) line(shell,pt(a,h),pt(a,h+24),pt(b,h+24))
        }
      }
      for(let i=0;i<=bays;i+=2){
        const s=i*bay
        line(axes,pt(s,-38),pt(s,top+34))
        line(fine,pt(s-5,-26),pt(s+5,-16))
      }
      line(fine,pt(-16,-21),pt(length+16,-21))
    }
  }
  for(const s of [-135,-116,0,20,344,360,450,468,902,925,1020,1040,1370]){
    line(shell,[s,-180],[s,1480])
    line(shell,[-180,s],[1480,s])
  }
  for(const s of [-58,405,970]){
    line(axes,[s,-220],[s,1500])
    line(axes,[-220,s],[1500,s])
    for(let i=0;i<16;i++){
      const n=i*6
      line(fine,[s-30,955+n],[s+30,955+n])
      line(fine,[955+n,s-30],[955+n,s+30])
    }
  }
  // Opposite street walls frame the open space in the middle of the sheet.
  house(28,516,132,330,4)
  house(172,690,155,156,3)
  house(496,28,330,140,4)
  house(708,190,118,144,3)
  house(478,1058,384,100,3)
  house(1058,530,116,340,5)
  house(1068,1068,296,156,3)
  for(const [x,y] of [[490,490],[490,736],[736,490],[736,736]]){
    rect(shell,x,y,140,140)
    rect(fine,x+6,y+6,128,128)
    for(let n=0;n<10;n++)line(fine,[x+12+n*12,y+6],[x+12+n*12,y+134])
  }
  const paths=layer=>layer.map(d=>'<path pathLength="1" d="'+d+'"/>').join('')
  const sheet=(content,cls)=>'<svg class="'+cls+'" viewBox="0 0 1600 940" preserveAspectRatio="xMidYMid slice">'+content+'</svg>'
  const main='<g id="quarter-lines">'+paths(shell)+'</g>'
  const details='<use href="#quarter-lines"/><path stroke-width=".75" d="'+fine.join('')+'"/>'+
    '<path stroke-width=".65" stroke-dasharray="9 3 2 3" d="'+axes.join('')+'"/>'+levels.join('')
  return '<div class="survey" aria-hidden="true">'+sheet(main,'survey-base')+
    sheet(details,'survey-detail')+'<i class="survey-lens"></i></div>'
}

