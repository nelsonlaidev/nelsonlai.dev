import { devices } from '@nelsonlaidev/brand/devices'
import srcSets from 'virtual:home-artwork'

// Match the hero's landscape, stacked and two-column layouts in both the preload and the image.
const sizes = [
  '(640px <= width <= 940px) and (height <= 500px) min(46vw, 25rem)',
  '(width < 801px) min(86vw, 30.72rem)',
  '(width < 1101px) 45vw',
  '(width <= 1200px) 43vw',
  'min(40.5vw, 570px)',
].join(', ')

export const instrumentArtwork = {
  light: { sizes, srcSet: srcSets[devices.nl01.src], src: devices.nl01.src },
  dark: { sizes, srcSet: srcSets[devices.nl01.dark], src: devices.nl01.dark },
}
