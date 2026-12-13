// Bounding box of a country's main landmass in map coordinates.
// A country path holds one subpath per island or exclave; framing all of them
// would zoom France out to include French Guiana, so only parts near the
// largest one are kept.

const ARGS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 }

export function subpathBoxes(d) {
  const tokens = d.match(/[a-df-z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi)
  const boxes = []
  let box = null
  let x = 0
  let y = 0
  let startX = 0
  let startY = 0
  let command = ''
  let i = 0

  const visit = () => {
    box.x1 = Math.min(box.x1, x)
    box.y1 = Math.min(box.y1, y)
    box.x2 = Math.max(box.x2, x)
    box.y2 = Math.max(box.y2, y)
  }

  while (i < tokens.length) {
    if (/^[a-z]$/i.test(tokens[i])) command = tokens[i++]
    const type = command.toLowerCase()
    const relative = command === type
    const args = tokens.slice(i, i + ARGS[type]).map(Number)
    i += ARGS[type]

    if (type === 'z') {
      x = startX
      y = startY
      continue
    }
    if (type === 'h') x = relative ? x + args[0] : args[0]
    else if (type === 'v') y = relative ? y + args[0] : args[0]
    else {
      // Only the end point of curves and arcs matters at this precision.
      const [endX, endY] = args.slice(-2)
      x = relative ? x + endX : endX
      y = relative ? y + endY : endY
    }
    if (type === 'm') {
      startX = x
      startY = y
      box = { x1: x, y1: y, x2: x, y2: y }
      boxes.push(box)
      command = relative ? 'l' : 'L'
    } else {
      visit()
    }
  }
  return boxes
}

export function pathBox(d) {
  const boxes = subpathBoxes(d)
  const size = (b) => (b.x2 - b.x1) * (b.y2 - b.y1)
  const main = { ...boxes.reduce((a, b) => (size(b) > size(a) ? b : a)) }
  const reach = Math.max(main.x2 - main.x1, main.y2 - main.y1, 8) * 0.35
  const rest = new Set(boxes)

  let grew = true
  while (grew) {
    grew = false
    for (const b of rest) {
      const gapX = Math.max(b.x1 - main.x2, main.x1 - b.x2, 0)
      const gapY = Math.max(b.y1 - main.y2, main.y1 - b.y2, 0)
      if (Math.hypot(gapX, gapY) > reach) continue
      main.x1 = Math.min(main.x1, b.x1)
      main.y1 = Math.min(main.y1, b.y1)
      main.x2 = Math.max(main.x2, b.x2)
      main.y2 = Math.max(main.y2, b.y2)
      rest.delete(b)
      grew = true
    }
  }

  const round = (n) => Math.round(n * 100) / 100
  return [round(main.x1), round(main.y1), round(main.x2 - main.x1), round(main.y2 - main.y1)]
}
