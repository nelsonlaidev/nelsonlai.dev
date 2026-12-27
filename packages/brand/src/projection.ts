type Projection = {
  center: number[]
  size: number[]
  matrix: number[]
}

// Map a source rectangle (a unit square by default) onto the projected plane.
// Corner exports start with the origin, the end of the x axis, then the y axis.
export function projectionMatrix(corners: number[][], [width, height]: readonly [number, number] = [1, 1]) {
  const [[x = 0, y = 0] = [], [right = 0, top = 0] = [], [left = 0, bottom = 0] = []] = corners
  return [(right - x) / width, (top - y) / width, (left - x) / height, (bottom - y) / height, x, y] as const
}

// Project a hit target into the same plane as its responsive device image.
export function placement(size: number[], part: Projection | number[][]) {
  const width = Math.max(1, size[0] ?? 1)
  const height = Math.max(1, size[1] ?? 1)

  if (Array.isArray(part)) {
    const [ux, uy, vx, vy, x, y] = projectionMatrix(part)
    const w = Math.hypot(ux, uy)
    const h = Math.hypot(vx, vy)

    return {
      left: `${(100 * x) / width}%`,
      top: `${(100 * y) / height}%`,
      width: `${(100 * w) / width}%`,
      height: `${(100 * h) / height}%`,
      transformOrigin: 'top left',
      transform: `matrix(${ux / (w || 1)},${uy / (w || 1)},${vx / (h || 1)},${vy / (h || 1)},0,0)`,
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
