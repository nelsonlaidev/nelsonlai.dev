import { devices as artwork } from '../devices'

export function slideCounter(index: number) {
  return `${String(index + 1).padStart(2, '0')} / ${String(artwork.nl05.slides.length).padStart(2, '0')}`
}
