// Assemble the registered drawings once, while rendering the static project page.
// Path order is the paint order of the numbered portfolio SVGs.
const fs = require('fs')
const path = require('path')

function sheet(id, transform = '') {
  const file = path.join(__dirname, '../src/assets/projects/FZ-p09' + id + '.svg')
  const source = fs.readFileSync(file, 'utf8')
  const shapes = [...source.matchAll(/<path ([^>]+?) d="([^"]*)"\/>/g)]
  const group = content => transform ? '<g transform="' + transform + '">' + content + '</g>' : content
  return (first, last = first, mode = 'still') => {
    if (!shapes[last]) throw new Error('Missing layer ' + id + '/' + last)
    return group(shapes.slice(first,last+1).map(([element,paint,d]) => {
      if (mode === 'still' || !paint.includes('fill="none"') || paint.includes('stroke-dasharray')) return element
      // A compound path contains several branches. Give each its own drawing clock.
      return d.match(/M[^M]+/g).map((branch,i) => {
        const line = mode === 'vehicles'
          ? 'class="vehicle" fill="none" stroke="#fff7c0" stroke-width="2.45" stroke-linecap="round" style="animation-delay:-' + (i*1.17) + 's"'
          : 'class="route" ' + paint
        return '<path ' + line + ' pathLength="1" d="' + branch + '"/>'
      }).join('')
    }).join(''))
  }
}
const layer = (stage, content, until = 99, delay = 0) =>
  '<g data-layer="' + [stage,until,delay].join(' ') + '">' + content + '</g>'
const svg = (box,parts) => '<svg viewBox="' + box + '" aria-hidden="true">' + parts.join('') + '</svg>'

function bypass() {
  const roads=sheet('b-04'), limits=sheet('b-01'), arc=sheet('b-02')
  return svg('0 0 750 661', [
    '<rect width="750" height="661" fill="#d3d3d4"/>', roads(0,35),
    layer(1,limits(36,37),1),
    layer(0,roads(36,39,'draw')),
    layer(1,limits(41),1,.2),
    layer(1,limits(38,40,'draw')),
    layer(2,arc(37,37,'draw'),2),
    layer(0,limits(42,44),99,.35)
  ])
}

function transit() {
  // Undo the different crops and scales used on the print sheets, in plan coordinates.
  const town=sheet('b-05','translate(90 148) scale(' + 1335/1376 + ') translate(-688 -688)')
  const blocks='translate(170 210) scale(' + 465/685 + ') translate(-342.5 -368)'
  const links=sheet('b-06',blocks), streets=sheet('b-07',blocks)
  const bus=sheet('b-08','translate(195 195) scale(' + 916/685 + ') translate(-342.5 -342.5)')
  return svg('-155 -150 710 710', [
    town(0,36),layer(0,town(37),1),layer(0,town(38,44,'draw'),0),
    layer(0,town(45,46,'draw')),layer(1,links(26,27,'draw'),1),
    layer(2,streets(26,35,'draw'),2),layer(0,town(47,48,'draw'),2,.22),
    layer(0,town(49,50),0,.46),layer(1,links(32,34),1,.44),
    layer(3,bus(31,43,'draw')),layer(3,bus(44,47),99,.46),
    layer(3,bus(38,41,'vehicles'),99,.72)
  ])
}

function context() {
  const [approach,runway,limits,heritage,centres,parks]=[19,20,21,22,23,24].map(n=>sheet('a-'+n))
  return svg('0 0 400 400', [
    runway(0,22),layer(0,approach(1)+approach(24,31,'draw'),0),
    layer(1,runway(23,29,'draw'),1),layer(2,limits(23,35,'draw'),2),
    layer(3,heritage(14,28)+heritage(34,43)+heritage(47,51),3),
    layer(4,centres(23,36,'draw'),4),
    layer(5,parks(1,2)+parks(12,18)+parks(22,25)+parks(29,34,'draw'))
  ])
}

function circles() {
  const radii=sheet('a-25'), hubs=sheet('a-26'), belt=sheet('a-27')
  return svg('0 0 400 400', [
    radii(3,4),layer(0,radii(2,2,'draw')),layer(0,radii(5,5,'draw'),1),
    layer(0,radii(6),1,.18),layer(0,radii(9),99,.18),
    layer(2,belt(1,1,'draw')+belt(5)),layer(1,hubs(10,12,'draw')),
    layer(0,radii(7,8),99,.38)
  ])
}

function districts() {
  const sketch=sheet('a-28'), city=sheet('a-34')
  return svg('0 0 400 400', [
    layer(4,city(0,9)),layer(2,city(10,19)),layer(4,city(20,22,'draw')),
    layer(0,sketch(5)+sketch(8),4),layer(1,city(27,33)),
    layer(0,city(23,26,'draw')),layer(0,city(34,35,'draw'),99,.25),
    layer(3,city(36,36,'draw')),layer(4,city(37)),layer(5,city(38)),
    layer(6,city(39,39,'draw')),layer(1,city(40)),layer(3,city(41,41,'draw')),
    layer(0,city(42),99,.4)
  ])
}

// Inline the vector originals so the cars can move independently of the
// dimension lines. Keep their local symbol IDs separate from the other SVGs.
function embankment(id) {
  const file=path.join(__dirname,'../src/assets/projects/FZ-p09a-0'+id+'.svg')
  const source=fs.readFileSync(file,'utf8').trim()
    .replace(/(id="|xlink:href="#)(c0|c1|t)"/g,'$1bank$2"')
  if(id===4) return source.replace(/<g transform="translate\(([^)]+)\) rotate\((0|180)\)">/g,
    (_,location,angle)=>'<g class="car-'+angle+'" transform="translate('+location+') rotate('+angle+')">')
  return source.replace(/<g transform="translate\(([\d.]+) 188\) scale\(([-\d.]+) ([-\d.]+)\)">/g,
    (tag,x,scale)=>tag.replace('<g ','<g class="walk-'+(scale<0?'back':'out')+'" '))
}

module.exports = () => ({
  drawing:require('./selenga-drawing')(), bank:[embankment(3),embankment(4)],
  bypass:bypass(), transit:transit(), context:context(), circles:circles(), districts:districts()
})
