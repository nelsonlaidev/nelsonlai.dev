import { avatarSeedCount, visitorColors, visitorSprites } from '@nelsonlaidev/api/schema/avatar'
import { createRange } from '@nelsonlaidev/utils'

export { avatarSeedCount, visitorColors, visitorSprites } from '@nelsonlaidev/api/schema/avatar'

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
