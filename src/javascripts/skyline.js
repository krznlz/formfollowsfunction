// The ground plane is X/Z. Each block gives the left corner, depth from
// the street, width, length, roof height, floor count and number of bays.
// The final view lines up with the verticals in the 16:9 crop of towers.webp.
const blocks = [
  [-52.73, 161.51, 9.79, 12.57, 25.22, 8, 5],
  [-34.75, 147.47, 9.93, 19.11, 25.93, 9, 4],
  [-24.8, 150.7, 4.65, 12.6, 24.7, 9, 2],
  [-7.14, 129.30, 10.79, 14.68, 27.48, 10, 4],
  [4.25, 137.1, 5.7, 11, 26.4, 10, 2],
  [17.32, 101.28, 11.25, 22.33, 31.21, 12, 4],
  [29.3, 104.6, 6.4, 15, 30.35, 12, 2]
]

function camera(t) {
  const turn = .65045 * (1 - t)
  const pitch = .625 * (1 - t)
  const cos = Math.cos(turn), sin = Math.sin(turn)
  const up = Math.sin(pitch), forward = Math.cos(pitch)
  const distance = 1555 - 69.5 * t
  const eyeX = 55.725 * (1 - t)
  const eyeY = 6 + 114.63 * (1 - t)
  const eyeZ = 25.55 * (1 - t)
  const horizon = 360 + 262.76 * t
  function depth(x, y, z) {
    return ((z - eyeZ) * cos - (x - eyeX) * sin) * forward - (y - eyeY) * up
  }
  function project(x, y, z) {
    const scale = distance / Math.max(1, depth(x, y, z))
    x -= eyeX
    z -= eyeZ
    return [
      640 + (x * cos + z * sin) * scale,
      horizon - ((z * cos - x * sin) * up + (y - eyeY) * forward) * scale
    ]
  }
  return { eyeX, eyeY, project, depth }
}

export function drawSkyline(ctx, t) {
  const {eyeX, eyeY, project, depth} = camera(t)
  const stroke = (color, width) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
    ctx.beginPath()
  }
  function segment(a, b) {
    ctx.moveTo(...a)
    ctx.lineTo(...b)
  }
  function face(points, width = 1) {
    ctx.moveTo(...points[0])
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i])
    ctx.closePath()
    ctx.fillStyle = '#fff'
    ctx.fill()
    stroke('#252621', width)
  }

  ctx.beginPath()
  // The graph paper sits behind the buildings. Restrict its nearest edge
  // to the front of the camera so the perspective lines never invert.
  const fade = ctx.createLinearGradient(0, -15, 0, 380)
  fade.addColorStop(0, 'rgba(190,191,187,0)')
  fade.addColorStop(.58, 'rgba(190,191,187,.86)')
  fade.addColorStop(1, 'rgba(190,191,187,.64)')
  for (let x = -230; x <= 190; x += 6) {
    const z = Math.max(32, 32 + x * (1 - t) * .8)
    segment(project(x, 0, z), project(x, 0, 360))
  }
  for (let z = 36; z < 343; z += 6) {
    segment(project(-240, 0, z), project(Math.min(190, z + 10), 0, z))
  }
  stroke(fade, .5)
  for (const [x, z, w, d, h] of blocks) {
    for (const y of [0, h]) {
      segment(project(x - 10, y, z), project(x + w + 11, y, z))
      segment(project(x, y, z - 7), project(x, y, z + d + 6))
    }
    for (const side of [x, x + w]) {
      segment(project(side, 0, z), project(side, h * 1.22, z))
      segment(project(side -.4, h - .45, z), project(side + .4, h + .45, z))
    }
  }
  stroke('#a2a3a0', .54)

  function wall(x, z, dx, dz, h, floors, bays) {
    function point(u, v) { return project(x + u * dx, h * v, z + u * dz) }
    function line(u, v, endU, endV) {
      segment(point(u, v), point(endU, endV))
    }
    face([point(0, 0), point(1, 0), point(1, 1), point(0, 1)], 1.1)
    for (let col = 0; col < bays; col++) {
      const left = (col + .12) / bays
      const right = (col + .85) / bays
      line(left, 0, left, .988)
      line(right, 0, right, .988)
      line(left - .045 / bays, 0, left - .045 / bays, .988)
      line(left + .27 / bays, 0, left + .27 / bays, .988)
      line(right + .04 / bays, 0, right + .04 / bays, .988)
      for (let row = 1; row < floors; row++) {
        const y = row / floors
        line(left, y, right, y)
        line(left, y + .14 / floors, right, y + .14 / floors)
        line(left, y + .7 / floors, right, y + .7 / floors)
        if (row % 3 === 0) line(left - .07 / bays, y - .06 / floors, right + .07 / bays, y - .06 / floors)
      }
    }
    stroke('#535450', .59)
    for (let col = 1; col < bays; col++) line(col / bays, 0, col / bays, .99)
    line(0, .988, 1, .988)
    stroke('#3a3b37', .82)
  }

  function order([x, z, w, d]) { return depth(x + w / 2, 0, z + d / 2) }
  for (const [x, z, w, d, h, floors, bays] of [...blocks].sort((a, b) => order(b) - order(a))) {
    if (eyeX < x || eyeX > x + w) {
      wall(eyeX < x ? x : x + w, z, 0, d, h, floors, Math.round(d / 2.25))
    }
    wall(x, z, w, 0, h, floors, bays)
    if (eyeY > h) {
      const roof = (inset, y) => [
        project(x + inset, y, z + inset), project(x + w - inset, y, z + inset),
        project(x + w - inset, y, z + d - inset), project(x + inset, y, z + d - inset)
      ]
      face(roof(0, h), 1.35)
      face(roof(.42, h), .72)
      face(roof(Math.min(w, d) * .19, h), .65)
    }
  }
}
