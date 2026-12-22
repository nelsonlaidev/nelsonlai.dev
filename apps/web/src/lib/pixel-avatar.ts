import { avatarSeedCount, visitorColors, visitorSprites } from '@detent/api/schema/avatar'

export { visitorColors, visitorSprites } from '@detent/api/schema/avatar'

export const authorPath =
  'M2 4h3v1H4v2H3v2H2v2H0V9h1V7h1zM6 4h2v1h1v3h1V6h1V4h2v2h-1v2h-1v2h2v1H9V9H8V7H7v2H6v2H4V9h1V7h1z'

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
    ?.map((bits, y) => Array.from({ length: 11 }, (_, x) => (bits & (1024 >> x) ? `M${x} ${y}h1v1h-1z` : '')).join(''))
    .join('')
}
