type Projection = {
  center: number[]
  size: number[]
  matrix: number[]
}

// Project a hit target into the same plane as its responsive device image.
// Corner exports start with the origin, the end of the x axis, then the y axis.
export function placement(size: number[], part: Projection | number[][]) {
  const width = Math.max(1, size[0] ?? 1)
  const height = Math.max(1, size[1] ?? 1)

  if (Array.isArray(part)) {
    const [[x = 0, y = 0] = [], [right = 0, top = 0] = []] = part
    const [left = 0, bottom = 0] = part[2] ?? []
    const w = Math.hypot(right - x, top - y)
    const h = Math.hypot(left - x, bottom - y)

    return {
      left: `${(100 * x) / width}%`,
      top: `${(100 * y) / height}%`,
      width: `${(100 * w) / width}%`,
      height: `${(100 * h) / height}%`,
      transformOrigin: 'top left',
      transform: `matrix(${(right - x) / (w || 1)},${(top - y) / (w || 1)},${(left - x) / (h || 1)},${(bottom - y) / (h || 1)},0,0)`,
    }
  }

  const {
    center: [x = 0, y = 0],
    size: [w = 0, h = 0],
    matrix,
  } = part

  return {
    left: `${(100 * x) / width}%`,
    top: `${(100 * y) / height}%`,
    width: `${(100 * w) / width}%`,
    height: `${(100 * h) / height}%`,
    transform: `translate(-50%,-50%) matrix(${matrix.join(',')},0,0)`,
  }
}
