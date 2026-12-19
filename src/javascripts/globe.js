// Natural Earth, land only. Local TopoJSON from world-atlas 2.0.2 (110m).
// https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json
/*! world-atlas (ISC) – Copyright 2013-2019 Michael Bostock

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY
SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION
OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN
CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
*/
import land from '../assets/land-110m.json'

const radians = Math.PI / 180
const tilt = 50 * radians
const north = Math.sin(tilt), forward = Math.cos(tilt)
const textureWidth = 2048
const textureHeight = textureWidth / 2
const stops = [
  // Latitude, longitude and central meridian of each composition.
  [51.8, 107.6, 125],
  [52.3, 104.3, 89],
  [43.1, 131.9, 142],
  [43.6, 39.7, 27]
]
const mix = (a, b, t) => a + (b - a) * t
function smooth(t) {
  t = Math.max(0, Math.min(1, t))
  return t*t*(3 - 2*t)
}

// Unpack the shared arcs once. No political boundaries, tile requests or
// external images. A slight bevel gives the coastline a shallow relief.
function coastline() {
  const surface = document.createElement('canvas')
  surface.width = textureWidth
  surface.height = textureHeight
  const ctx = surface.getContext('2d')
  const {scale, translate} = land.transform
  const arcs = land.arcs.map(arc => {
    let x = 0, y = 0
    return arc.map(([dx, dy]) => {
      x += dx
      y += dy
      return [(x*scale[0]+translate[0]+180)*textureWidth/360, (90-y*scale[1]-translate[1])*textureHeight/180]
    })
  })
  for (const polygon of land.objects.land.geometries[0].arcs) {
    ctx.beginPath()
    for (const ring of polygon) {
      // A shared arc may cross ±180° (notably the Chukchi Peninsula).
      // Unwrap it before closing the polygon, then tile at the world seam.
      const points = []
      let previous
      for (const id of ring) {
        const part = id < 0 ? arcs[~id].slice().reverse() : arcs[id]
        for (const [x, y] of part) {
          const u = x + textureWidth * Math.round(((previous ?? x) - x) / textureWidth)
          points.push([u, y])
          previous = u
        }
      }
      const [x0, y0] = points[0]
      for (const shift of [-textureWidth, 0, textureWidth]) {
        ctx.moveTo(x0 + shift, y0)
        for (const [u, v] of points) ctx.lineTo(u + shift, v)
        if (Math.abs(previous-x0) > textureWidth/2) {
          ctx.lineTo(previous + shift, textureHeight)
          ctx.lineTo(x0 + shift, textureHeight)
        }
        ctx.closePath()
      }
    }
    ctx.fill('evenodd')
  }
  const pixels = ctx.getImageData(0, 0, textureWidth, textureHeight).data
  const surfaceTone = new Float32Array(textureWidth * textureHeight)
  for (let i=0; i<surfaceTone.length; i++) {
    const j = i*4+3
    const light = pixels[j + 4*(textureWidth+1)] || 0
    const shade = pixels[j - 4*(textureWidth+1)] || 0
    surfaceTone[i] = (pixels[j]*28 + (light - shade)*7)/255
  }
  return surfaceTone
}

// Orthographic projection. Latitude is fixed, so the expensive sphere
// projection can be cached. Rotation only shifts the longitude lookup.
function sphere(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const texture = coastline()
  const n = canvas.width
  const image = ctx.createImageData(n, n)
  const pixels = image.data
  const uv = new Uint32Array(n*n)
  const shade = new Uint8Array(n*n)
  const mask = textureWidth - 1
  for (let i=0; i<n*n; i++) {
    const x = ((i % n) + .5)*2/n - 1
    const y = 1 - (Math.floor(i/n) + .5)*2/n
    const r2 = x*x+y*y
    if (r2 >= 1) continue
    const z = Math.sqrt(1 - r2)
    const phi = Math.asin(y*forward + z*north)
    const lambda = Math.atan2(x, z*forward - y*north)
    const v = Math.min(textureHeight-1, Math.floor((.5 - phi/Math.PI)*textureHeight))
    uv[i] = v*textureWidth + (Math.floor((.5 + lambda/(2*Math.PI))*textureWidth) & mask)
    shade[i] = Math.round(33 + 14*z + 9*y - 7*x)
    pixels[i*4+3] = 255 * smooth((1-r2)/.26)
  }
  let previous = -1
  return longitude => {
    const shift = longitude*textureWidth/360
    if (Math.abs(shift-previous) < .02) return
    previous = shift
    const whole = Math.floor(shift)
    const fraction = shift - whole
    for (let i=0, j=0; i<uv.length; i++, j+=4) {
      if (!pixels[j+3]) continue
      const row = uv[i] & ~mask
      const column = (uv[i]+whole) & mask
      const tone = shade[i] + mix(texture[row+column],texture[row+((column+1)&mask)],fraction)
      pixels[j] = tone
      pixels[j+1] = tone + 1
      pixels[j+2] = tone - 1
    }
    ctx.putImageData(image, 0, 0)
  }
}

export function createGlobe(atlas) {
  const canvas = atlas.querySelector('.globe canvas')
  const target = atlas.querySelector('.globe-target')
  let draw
  return progress => {
    if (!draw) draw = sphere(canvas)
    const i = Math.min(stops.length-2, Math.floor(progress))
    const t = smooth((progress - i - .12)/.76)
    const [lat, lon, meridian] = stops[i].map((a,k) => mix(a,stops[i+1][k],t))
    draw(meridian)
    const phi = lat * radians, delta = (lon - meridian) * radians
    const x = Math.cos(phi)*Math.sin(delta)
    const y = Math.sin(phi)*forward - Math.cos(phi)*Math.cos(delta)*north
    target.style.left = (50 + x*50) + '%'
    target.style.top = (50 - y*50) + '%'
    target.style.setProperty('--acquired', smooth((Math.abs(t-.5) - .08)/.29))
    target.style.setProperty('--angle', (i+t)*90 + 'deg')
  }
}
