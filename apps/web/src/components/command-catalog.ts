import type { PostSummary } from '@/features/posts/types'
import type { ProjectSummary } from '@/features/projects/types'
import type { Locale } from '@/paraglide/runtime'
import type { NavigationArtName } from './navigation-art'

import { SiFacebook, SiGithub, SiInstagram, SiX } from '@icons-pack/react-simple-icons'
import { deskDevices } from '@nelsonlaidev/devices/nl06/targets'
import {
  BookOpenIcon,
  CircleHelpIcon,
  ContrastIcon,
  CopyIcon,
  GlobeIcon,
  LaptopIcon,
  LayersIcon,
  LayoutGridIcon,
  MailIcon,
  RssIcon,
  SettingsIcon,
  UserIcon,
} from 'lucide-react'

import { getEquipment } from '@/features/pages/equipment'
import { postEdition } from '@/features/posts/cartridge'
import { projectCaption } from '@/features/projects/catalog'
import { devices } from '@/lib/devices'
import { LOCALE_LABELS } from '@/lib/locales'
import { HEADER_LINKS } from '@/lib/navigation'
import { indexSearchItem } from '@/lib/search'
import { SITE } from '@/lib/site'
import { PRIMARY_SOCIAL_LINKS } from '@/lib/social-links'
import { m } from '@/paraglide/messages'
import { locales, localizeHref } from '@/paraglide/runtime'

export type Command = {
  title: string
  group: string
  icon: React.ComponentType<{ className?: string }>
  aliases: string
  art?: NavigationArtName
  description?: string
  meta?: string
  pin?: number[]
} & (
  | { kind: 'page'; to: (typeof HEADER_LINKS)[number]['to'] | '/devices' | '/brand'; hash?: string }
  | { kind: 'external' | 'social'; href: string }
  | { kind: 'project'; project: ProjectSummary }
  | { kind: 'post'; post: PostSummary }
  | { kind: 'locale'; locale: Locale }
  | { kind: 'action'; action: 'guide' | 'profile' | 'language' | 'settings' | 'login' | 'theme' | 'email' | 'link' }
)

type CatalogOptions = {
  locale: Locale
  posts?: PostSummary[]
  projects?: ProjectSummary[]
  signedIn: boolean
}

export function createCommands(options: CatalogOptions) {
  const { locale, posts, projects, signedIn } = options
  const pages = m.command_pages()
  const actions = m.command_actions()
  const languages = m.nav_change_language()
  const social = m.command_social()
  const languageNames = new Intl.DisplayNames([locale], { type: 'language' })

  // cspell:language en-US,es,pt-br
  const gearAliases: Record<string, string> = {
    'gear-laptop': 'Apple MacBook 筆電 笔记本 ノートパソコン portátil',
    'gear-monitor': 'display 螢幕 屏幕 モニター',
    'gear-tower': `pc computer 主機 主机 ${locales.map((lang) => m.uses_tower({}, { locale: lang })).join(' ')}`,
    'gear-keyboard': '鍵盤 键盘 teclado キーボード',
    'gear-mouse': '滑鼠 鼠标 マウス ratón',
    'gear-phone': '手機 手机 スマートフォン teléfono celular',
    'gear-pods': 'earbuds 耳機 耳机 イヤホン auriculares',
  }
  const groups: Record<string, string> = {
    setup: m.command_gear(),
    hardware: m.uses_build(),
    coding: m.uses_dev(),
    software: m.uses_apps(),
  }

  const commands: Command[] = [
    ...HEADER_LINKS.map<Command>((link) => ({
      ...link,
      kind: 'page',
      title: link.label(),
      description: link.description(),
      group: pages,
      aliases: [
        link.aliases,
        link.art === 'projects' ? '' : link.art.replace('nl', 'NL-'),
        ...locales.map((lang) => link.label({}, { locale: lang })),
      ].join(' '),
    })),
    ...(projects ?? []).map<Command>((project) => {
      const { aliases, card } = projectCaption(project)
      return {
        kind: 'project',
        title: project.title,
        description: card,
        group: m.nav_projects(),
        aliases,
        project,
        meta: project.techstack.join(' · '),
        icon: LayersIcon,
      }
    }),
    ...(posts ?? []).map<Command>((post) => {
      const edition = postEdition(post)
      return {
        kind: 'post',
        title: post.title,
        description: post.description,
        group: m.nav_blog(),
        aliases: edition.aliases,
        meta: `${edition.date} · ${m.blog_minutes({ minutes: post.minutes })}`,
        post,
        icon: BookOpenIcon,
      }
    }),
    ...getEquipment().map<Command>((equipment) => {
      const hardware = equipment.group === 'hardware'
      const icon = hardware ? LayersIcon : LayoutGridIcon

      // Individual PC components share the tower pin on the desk.
      const device = deskDevices.get(hardware ? 'gear-tower' : equipment.id)
      const group = groups[equipment.group] ?? m.nav_uses()
      return {
        kind: 'page',
        title: equipment.name,
        group,
        description: equipment.description,
        aliases: [
          equipment.id,
          group,
          equipment.group,
          equipment.description,
          gearAliases[equipment.id],
          equipment.group === 'setup' ? 'gear uses' : equipment.url.split('/')[2],
        ].join(' '),
        hash: equipment.id,
        to: devices.nl06.to,
        art: device ? 'nl06' : undefined,
        meta: device ? `${m.nav_uses()} · ${devices.nl06.code}` : undefined,
        pin: device?.pin,
        icon: equipment.group === 'setup' ? LaptopIcon : icon,
      }
    }),
    {
      kind: 'page',
      title: m.nav_brand(),
      to: '/brand',
      group: pages,
      icon: LayersIcon,
      aliases: `brand logos identity ${locales.map((lang) => m.nav_brand({}, { locale: lang })).join(' ')}`,
    },
    {
      kind: 'page',
      title: m.design_devices(),
      to: '/devices',
      group: pages,
      icon: LayoutGridIcon,
      aliases: `nl devices ${locales.map((lang) => m.design_devices({}, { locale: lang })).join(' ')}`,
    },
    {
      kind: 'external',
      title: m.nav_design(),
      href: SITE.designSystem,
      group: pages,
      icon: LayoutGridIcon,
      aliases: `detent design system tokens ${locales.map((lang) => m.nav_design({}, { locale: lang })).join(' ')}`,
    },
    {
      kind: 'external',
      title: 'RSS',
      href: localizeHref('/rss.xml', { locale }),
      group: pages,
      icon: RssIcon,
      aliases: 'feed subscribe 訂閱',
    },
    {
      kind: 'page',
      title: `${devices.nl11.code} · ${devices.nl11.label()}`,
      to: devices.nl11.to,
      hash: devices.nl11.hash,
      group: pages,
      icon: LayoutGridIcon,
      aliases: 'nl11 control panel',
    },
    {
      kind: 'action',
      title: `${devices.nl01.code} · ${m.studio_help()}`,
      action: 'guide',
      group: actions,
      icon: CircleHelpIcon,
      aliases: 'nl01 guide help 操作說明',
    },
    {
      kind: 'action',
      title: m.common_labels_settings(),
      action: 'settings',
      group: actions,
      icon: SettingsIcon,
      aliases: 'settings preferences appearance reading 設定 閱讀',
    },
    {
      kind: 'action',
      title: signedIn ? m.common_labels_account() : m.common_sign_in(),
      action: signedIn ? 'profile' : 'login',
      group: actions,
      icon: UserIcon,
      aliases: 'account profile sign in login avatar 帳號 登入 頭像',
    },
    {
      kind: 'action',
      title: m.nav_theme(),
      action: 'theme',
      group: actions,
      icon: ContrastIcon,
      aliases: `appearance theme dark light mode 深色 淺色 主題 ${m.command_mode()}`,
    },
    {
      kind: 'action',
      title: m.command_email(),
      action: 'email',
      group: actions,
      icon: MailIcon,
      aliases: `copy email mail contact 電郵 ${SITE.email}`,
    },
    {
      kind: 'action',
      title: m.command_link(),
      action: 'link',
      group: actions,
      icon: CopyIcon,
      aliases: 'copy url link share page 網址',
    },
    {
      kind: 'action',
      title: languages,
      action: 'language',
      group: actions,
      icon: GlobeIcon,
      aliases: 'language locale translation change 語言',
    },
    ...locales.map<Command>((lang) => ({
      kind: 'locale',
      title: LOCALE_LABELS[lang],
      locale: lang,
      group: languages,
      icon: GlobeIcon,
      aliases: [lang, languages, 'language', languageNames.of(lang)].join(' '),
    })),
    ...PRIMARY_SOCIAL_LINKS.map<Command>(({ title, href }) => ({
      title,
      kind: 'social',
      href,
      group: social,
      icon: { GitHub: SiGithub, X: SiX, Instagram: SiInstagram, Facebook: SiFacebook }[title],
      aliases: `${new URL(href).hostname} ${title === 'X' ? 'twitter' : ''} nelsonlaidev social`,
    })),
  ]

  return commands.map((item) => {
    const primaryPage = item.kind === 'page' && Boolean(item.art) && !item.hash
    let key = item.title
    if (item.kind === 'post') key = item.post.slug
    if (item.kind === 'project') key = item.project.slug

    return {
      ...item,
      key: item.group + key,
      showByDefault: primaryPage || item.kind === 'action' || item.kind === 'social',
      hasPreview: Boolean(item.art) || item.kind === 'project' || item.kind === 'post',
      search: indexSearchItem(item),
    }
  })
}
