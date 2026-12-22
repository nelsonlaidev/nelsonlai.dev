import { SITE } from './site'

export const PRIMARY_SOCIAL_LINKS = [
  {
    href: SITE.socials.github,
    title: 'GitHub',
  },
  {
    href: SITE.socials.facebook,
    title: 'Facebook',
  },
  {
    href: SITE.socials.instagram,
    title: 'Instagram',
  },
  {
    href: SITE.socials.twitter,
    title: 'X',
  },
] as const

export const SOCIAL_LINKS = [
  ...PRIMARY_SOCIAL_LINKS,
  {
    href: SITE.socials.youtube,
    title: 'YouTube',
  },
]
