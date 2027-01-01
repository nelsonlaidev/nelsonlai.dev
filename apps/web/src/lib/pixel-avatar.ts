import { createRange } from '@nelsonlaidev/utils'

// Seed v1 persists the sprite index and color band. Changing either tuple length requires a migration.
const spriteCount = 29
const colorCount = 16

// Eleven-pixel silhouettes. Bits are read from left to right, top to bottom.
export const visitorSprites = [
  [0, 514, 774, 910, 1022, 2047, 1771, 1771, 2047, 1022, 508], // cat
  [32, 112, 248, 508, 1022, 2047, 1771, 2047, 1755, 514, 0], // ghost
  [0, 774, 396, 216, 508, 1022, 1771, 2047, 1365, 216, 0], // invader
  [0, 768, 1926, 974, 508, 32, 1022, 1022, 508, 508, 248], // seedling
  [32, 112, 112, 508, 2047, 1022, 508, 508, 476, 774, 0], // star
  [0, 32, 112, 32, 1022, 2047, 1771, 2047, 1799, 1022, 0], // robot
  [396, 396, 396, 396, 1022, 2047, 1771, 2047, 2015, 1022, 0], // bunny
  [0, 112, 508, 910, 1799, 477, 2047, 1022, 508, 216, 0],
  [0, 112, 248, 476, 420, 508, 1022, 1911, 1365, 32, 80], // rocket
  [0, 396, 990, 2047, 2047, 2047, 1022, 508, 248, 112, 32],
  [32, 546, 248, 508, 508, 2047, 508, 508, 248, 546, 32],
  [0, 112, 396, 514, 1025, 1799, 1799, 1799, 1799, 774, 0],
  [0, 112, 508, 1022, 1225, 1225, 2047, 508, 476, 248, 0],
  [0, 64, 192, 385, 771, 1543, 2047, 1022, 508, 248, 0],
  [32, 112, 248, 508, 1022, 2047, 1531, 1022, 508, 112, 32], // diamond
  [32, 248, 508, 990, 2047, 2047, 248, 216, 216, 248, 112], // mushroom
  [0, 112, 216, 396, 774, 1539, 2047, 1975, 1975, 1975, 0], // house
  [112, 508, 910, 1799, 1539, 1539, 1799, 1022, 508, 112, 0], // orbit
  [0, 112, 248, 1022, 2047, 1667, 1799, 1022, 508, 0, 0], // camera
  [0, 510, 510, 390, 390, 390, 1926, 1934, 1806, 12, 0], // notes
  [0, 252, 510, 1022, 2046, 2046, 1022, 1792, 1792, 1022, 0],
  [0, 408, 1020, 2046, 2046, 1020, 408, 144, 144, 240, 0],
  [0, 636, 1799, 2047, 2047, 1651, 2047, 1022, 248, 112, 0],
  [0, 2, 14, 62, 254, 1022, 2046, 508, 216, 144, 0],
  [0, 32, 112, 248, 2047, 1771, 2047, 1022, 248, 216, 0],
  [0, 2046, 1020, 504, 240, 96, 240, 504, 1020, 2046, 0],
  [0, 2047, 1025, 1285, 1157, 1285, 1025, 2047, 112, 508, 0],
  [112, 248, 508, 508, 248, 112, 1022, 2047, 1771, 2047, 0],
  [0, 32, 96, 224, 480, 1022, 126, 28, 24, 16, 0],
] as const satisfies readonly number[][] & { length: typeof spriteCount }

export const visitorColors = [
  '#c7b2ff',
  '#a0e9bf',
  '#ffb17d',
  '#9cc7ff',
  '#ffe081',
  '#ffabc7',
  '#92e2ea',
  '#c0df86',
  '#fab5a4',
  '#b7cbf6',
  '#b1e2d8',
  '#f4c780',
  '#dfa8f7',
  '#dee589',
  '#ffa6ae',
  '#85d8ed',
] as const satisfies readonly string[] & { length: typeof colorCount }

export const avatarSeedCount = spriteCount * colorCount

export const authorViewBox = '-3 -5 20 20'

export const authorPath =
  'M0 8h1V5h1V3h1V1h1V0h3v4h1v4h1v2H6V9H5V6H4v1H3v3H0zM8 2h1V0h3v2h-1v4h-1v1h4v2h-1v1h-3V8H9V4H8z'

export function defaultAvatarSeed(id: string) {
  let seed = 0

  for (const char of id) {
    seed = (seed * 31 + (char.codePointAt(0) ?? 0)) % avatarSeedCount
  }

  return seed
}

export function avatarColor(seed: number) {
  return (((seed % visitorSprites.length) % 8) + Math.floor(seed / visitorSprites.length)) % visitorColors.length
}

export function avatarSeed(sprite: number, color: number) {
  const band = (color - (sprite % 8) + visitorColors.length) % visitorColors.length

  return sprite + visitorSprites.length * band
}

export function visitorPath(index: number) {
  return visitorSprites[index]
    ?.map((bits, y) =>
      createRange(11)
        .map((x) => (bits & (1024 >> x) ? `M${x} ${y}h1v1h-1z` : ''))
        .join(''),
    )
    .join('')
}
