import type { devices } from '@nelsonlaidev/devices'

import { Album } from '@nelsonlaidev/devices/nl05'

import { deviceTitle, infoStage } from '@/features/pages/info-layout'
import { useDeviceChoice } from '@/features/pages/use-device-choice'
import { m } from '@/paraglide/messages'

export function AboutAlbum() {
  const slides = [
    {
      title: m.about_album_labels_0(),
      caption: m.about_album_scenes_0(),
      alt: m.about_album_alt_0(),
    },
    {
      title: m.about_album_labels_1(),
      caption: m.about_album_scenes_1(),
      alt: m.about_album_alt_1(),
    },
    {
      title: m.about_album_labels_2(),
      caption: m.about_album_scenes_2(),
      alt: m.about_album_alt_2(),
    },
    {
      title: m.about_album_labels_3(),
      caption: m.about_album_scenes_3(),
      alt: m.about_album_alt_3(),
    },
  ] as const satisfies { length: typeof devices.nl05.slides.length }
  const [index, setIndex] = useDeviceChoice<number>(
    'album',
    0,
    slides.map((_, i) => i),
  )
  return (
    <Album
      slides={slides}
      index={index}
      onChange={setIndex}
      deviceTitle={deviceTitle}
      infoStage={infoStage}
      labels={{
        art: m.about_album_art(),
        intro: m.about_album_intro(),
        next: m.about_album_next(),
        slides: m.about_album_slides(),
        aboutTitle: m.about_title(),
        hongKong: m.common_hong_kong(),
      }}
    />
  )
}
