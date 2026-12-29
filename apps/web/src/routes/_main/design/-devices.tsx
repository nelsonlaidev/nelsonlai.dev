import type { PanelState } from '@nelsonlaidev/brand/control-panel'

import { authClient } from '@nelsonlaidev/auth/client'
import { PanelArtwork } from '@nelsonlaidev/brand/control-panel'
import { cn } from '@nelsonlaidev/ui/cn'
import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
import { Link } from '@tanstack/react-router'
import { ArrowUpRightIcon } from 'lucide-react'
import { use } from 'react'

import { SiteControlsContext } from '@/components/main-layout'
import { NavigationArt } from '@/components/navigation-art'
import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { devices } from '@/lib/devices'
import { HEADER_LINKS } from '@/lib/navigation'
import { localizeHref } from '@/paraglide/runtime'

const navigationDevices = HEADER_LINKS.filter((link) => link.art !== 'projects').toSorted((a, b) =>
  a.art.localeCompare(b.art),
)
const deviceStyle = cn(
  '@container grid aspect-[1.52] place-items-center overflow-hidden rounded-panel border bg-[radial-gradient(ellipse_at_40%_0%,var(--background),var(--card))] max-[761px]:aspect-[1.28]',
  'motion-safe:*:transition-transform motion-safe:*:duration-(--surface-duration) motion-safe:*:ease-(--motion-out) motion-safe:group-hover:*:-translate-y-1',
)
const caption =
  'flex flex-wrap items-center gap-[.6rem] pt-4 font-[530] [&_code]:whitespace-nowrap [&_svg]:ml-auto [&_svg]:w-4.25 [&_svg]:h-[1.2rem] [&_svg]:text-muted-foreground max-[761px]:text-detail max-[761px]:gap-[.2rem] max-[761px]:[&_code]:w-full'

export function DesignDevices(props: { panel: PanelState }) {
  const controls = use(SiteControlsContext)
  const dark = controls?.dark ?? false
  const { data: session } = authClient.useSession()
  const isAdmin = session?.user.role === 'admin'

  const consolePreview = (
    <>
      <div className={deviceStyle} aria-hidden='true'>
        <div className='relative w-[84%]'>
          <img className='block w-full' loading='lazy' src={devices.nl09.src} alt='' />
          <svg
            viewBox='0 0 300 80'
            strokeWidth={1.7}
            strokeLinecap='round'
            strokeLinejoin='round'
            className='absolute top-[12%] left-[5%] h-[76%] w-[66%] fill-none stroke-none'
          >
            <path d='M0 59H300M0 35H300M0 11H300' stroke='#37373a' />
            <path
              d='M0 57 20 29 40 48 60 28 80 33 100 16 120 56 140 40 160 49 180 23 200 32 220 14 240 34 260 21 280 8 300 16'
              stroke='#ff6726'
              strokeWidth={2}
            />
          </svg>
          <i className='absolute top-[33%] left-[86%] h-[9%] w-[.5%] rotate-[-24deg] rounded-xs bg-orange' />
        </div>
      </div>
      <p className={caption}>
        <code>{devices.nl09.code}</code>
        {devices.nl09.label()}
        <ArrowUpRightIcon aria-hidden='true' className={cn(!isAdmin && 'invisible')} />
      </p>
    </>
  )

  return (
    <div className='grid grid-cols-4 gap-x-[1.35rem] gap-y-8 *:min-w-0 *:rounded-[12px] max-[971px]:grid-cols-2 max-[761px]:gap-x-[.85rem] max-[761px]:gap-y-[1.8rem]'>
      {navigationDevices.map((link) => {
        const { art } = link
        return (
          <Link key={art} to={link.to} className='group'>
            <div className={deviceStyle}>
              <span className='grid w-[89%] place-items-center *:w-[70%]'>
                <NavigationArt art={link.art} dark={dark} thumbnail />
              </span>
            </div>
            <p className={caption}>
              <code>{devices[art].code}</code>
              {link.label()}
              <ArrowUpRightIcon aria-hidden='true' />
            </p>
          </Link>
        )
      })}
      <button
        className='group'
        type='button'
        onClick={() => {
          if (session) controls?.setPanel(devices.nl07.action)
          else signInDialogHandle.open(null)
        }}
      >
        <span className={deviceStyle}>
          <span
            aria-hidden='true'
            className='relative flex aspect-[1.6] w-[60cqw] -rotate-12 items-end justify-between rounded-[3cqw] bg-linear-[120deg,#eee,#c7c7c7] p-[4cqw] text-[#222] shadow-[0_1cqw_0_#777,0_4cqw_6cqw_#0003] before:absolute before:inset-x-[42%] before:top-[4cqw] before:h-[2.3cqw] before:rounded-[1.2cqw] before:bg-[#333]'
          >
            <img alt='' src={devices.nl07.src} className='w-[24%]' />
            <b className='font-mono text-[4cqw] leading-[normal] font-emphasis'>{devices.nl07.code}</b>
          </span>
        </span>
        <span className={caption}>
          <code>{devices.nl07.code}</code>
          {devices.nl07.label()}
          <ArrowUpRightIcon aria-hidden='true' />
        </span>
      </button>
      <a href={localizeHref(devices.nl08.to)} className='group'>
        <div className={deviceStyle}>
          <img src={devices.nl08.src} className='w-[62%] drop-shadow-[0_8px_7px_#0003]' loading='lazy' alt='' />
        </div>
        <p className={caption}>
          <code>{devices.nl08.code}</code>404
          <ArrowUpRightIcon aria-hidden='true' />
        </p>
      </a>
      {isAdmin ? (
        <Link to={devices.nl09.to} className='group' preload={false}>
          {consolePreview}
        </Link>
      ) : (
        <div>{consolePreview}</div>
      )}
      <Link to={devices.nl10.to} className='group'>
        <div className={deviceStyle}>
          <img
            src={devices.nl10.src}
            className='h-[85%] w-[54%] object-contain drop-shadow-[0_8px_7px_#0003]'
            loading='lazy'
            alt=''
          />
        </div>
        <p className={caption}>
          <code>{devices.nl10.code}</code>
          {devices.nl10.label()}
          <ArrowUpRightIcon aria-hidden='true' />
        </p>
      </Link>
      <a href={`#${devices.nl11.hash}`} className='group'>
        <div className={deviceStyle} aria-hidden='true'>
          <div data-nl11='' data-phase={props.panel.phase} className='pointer-events-none w-[76%]'>
            <PanelArtwork state={props.panel} />
          </div>
        </div>
        <p className={caption}>
          <code>{devices.nl11.code}</code>
          {devices.nl11.label()}
          <ArrowUpRightIcon aria-hidden='true' />
        </p>
      </a>
      <ExternalLink href={devices.nl12.href} className='group'>
        <div className={deviceStyle} aria-hidden='true'>
          <div className='relative w-[58%] drop-shadow-[0_8px_7px_#0003]'>
            <img src={devices.nl12.src} loading='lazy' alt='' className='w-full' width={160} height={136} />
            <svg viewBox='0 0 1360 1152' className='absolute inset-0 size-full fill-none' strokeLinejoin='round'>
              <path
                stroke='#ff7236'
                strokeWidth='21'
                d='M160 492l100-40 60 24 87-178 78 229 78-88 80 15 104-210 93 224 75-62 55 60 106-105 125 42'
              />
              <path stroke='#181818' strokeWidth='23' d='M883 877l-45 45 45 45m230-90 45 45-45 45' />
            </svg>
          </div>
        </div>
        <p className={caption}>
          <code>{devices.nl12.code}</code>
          {devices.nl12.label()}
          <ArrowUpRightIcon aria-hidden='true' />
        </p>
      </ExternalLink>
    </div>
  )
}
