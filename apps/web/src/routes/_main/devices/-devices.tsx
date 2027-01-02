import type { PanelState } from '@nelsonlaidev/devices/nl11'

import { Printer } from '@nelsonlaidev/devices/nl10'
import { PanelArtwork } from '@nelsonlaidev/devices/nl11'
import { SignalMonitorPreview } from '@nelsonlaidev/devices/nl12/preview'
import { cn } from '@nelsonlaidev/ui/cn'
import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
import { useTheme } from '@nelsonlaidev/ui/components/theme-provider'
import { Link } from '@tanstack/react-router'
import { ArrowUpRightIcon } from 'lucide-react'
import { use } from 'react'

import { SitePanelContext } from '@/components/main-layout'
import { NavigationArt } from '@/components/navigation-art'
import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { authClient } from '@/lib/auth-client'
import { devices } from '@/lib/devices'
import { HEADER_LINKS } from '@/lib/navigation'
import { localizeHref } from '@/paraglide/runtime'

const navigationDevices = HEADER_LINKS.filter((link) => link.art !== 'projects').toSorted((a, b) =>
  a.art.localeCompare(b.art),
)

type DeviceFrameProps = {
  'aria-hidden'?: boolean
  children: React.ReactNode
}

function DeviceFrame(props: DeviceFrameProps) {
  const { children, 'aria-hidden': ariaHidden } = props

  return (
    <span
      aria-hidden={ariaHidden}
      className='@container grid aspect-[1.52] place-items-center overflow-hidden rounded-panel border bg-[radial-gradient(ellipse_at_40%_0%,var(--background),var(--card))] motion-safe:*:transition-transform motion-safe:*:duration-(--surface-duration) motion-safe:*:ease-(--motion-out) motion-safe:group-hover:*:-translate-y-1 max-[761px]:aspect-[1.28]'
    >
      {children}
    </span>
  )
}

type DeviceCaptionProps = {
  code: string
  children: React.ReactNode
  hideArrow?: boolean
}

function DeviceCaption(props: DeviceCaptionProps) {
  const { code, children, hideArrow } = props

  return (
    <span className='flex flex-wrap items-center gap-[.6rem] pt-4 font-[530] max-[761px]:gap-[.2rem] max-[761px]:text-detail [&_code]:whitespace-nowrap max-[761px]:[&_code]:w-full [&_svg]:ml-auto [&_svg]:h-[1.2rem] [&_svg]:w-4.25 [&_svg]:text-muted-foreground'>
      <code>{code}</code>
      {children}
      <ArrowUpRightIcon aria-hidden='true' className={cn(hideArrow && 'invisible')} />
    </span>
  )
}

export function DesignDevices(props: { panel: PanelState }) {
  const setPanel = use(SitePanelContext)
  const dark = useTheme().resolvedTheme === 'dark'
  const { data: session } = authClient.useSession()
  const isAdmin = session?.user.role === 'admin'

  const consolePreview = (
    <>
      <DeviceFrame aria-hidden>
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
      </DeviceFrame>
      <DeviceCaption code={devices.nl09.code} hideArrow={!isAdmin}>
        {devices.nl09.label()}
      </DeviceCaption>
    </>
  )

  return (
    <div className='grid grid-cols-4 gap-x-[1.35rem] gap-y-8 *:min-w-0 *:rounded-[12px] max-[971px]:grid-cols-2 max-[761px]:gap-x-[.85rem] max-[761px]:gap-y-[1.8rem] [&_code]:font-mono [&_code]:text-[.875rem]/compact [&_code]:font-normal [&_code]:tracking-[-.035em] [&_code]:text-muted-foreground'>
      {navigationDevices.map((link) => {
        const { art } = link
        return (
          <Link key={art} to={link.to} className='group'>
            <DeviceFrame>
              <span className='grid w-[89%] place-items-center *:w-[70%]'>
                <NavigationArt art={link.art} dark={dark} thumbnail />
              </span>
            </DeviceFrame>
            <DeviceCaption code={devices[art].code}>{link.label()}</DeviceCaption>
          </Link>
        )
      })}
      <button
        className='group'
        type='button'
        onClick={() => {
          if (session) setPanel?.(devices.nl07.action)
          else signInDialogHandle.open(null)
        }}
      >
        <DeviceFrame>
          <span
            aria-hidden='true'
            className='relative flex aspect-[1.6] w-[60cqw] -rotate-12 items-end justify-between rounded-[3cqw] bg-linear-[120deg,#eee,#c7c7c7] p-[4cqw] text-[#222] shadow-[0_1cqw_0_#777,0_4cqw_6cqw_#0003] before:absolute before:inset-x-[42%] before:top-[4cqw] before:h-[2.3cqw] before:rounded-[1.2cqw] before:bg-[#333]'
          >
            <img alt='' src={devices.nl07.src} className='w-[24%]' />
            <b className='font-mono text-[4cqw] leading-[normal] font-emphasis'>{devices.nl07.code}</b>
          </span>
        </DeviceFrame>
        <DeviceCaption code={devices.nl07.code}>{devices.nl07.label()}</DeviceCaption>
      </button>
      <a href={localizeHref(devices.nl08.to)} className='group'>
        <DeviceFrame>
          <img src={devices.nl08.src} className='w-[62%] drop-shadow-[0_8px_7px_#0003]' loading='lazy' alt='' />
        </DeviceFrame>
        <DeviceCaption code={devices.nl08.code}>404</DeviceCaption>
      </a>
      {isAdmin ? (
        <Link to={devices.nl09.to} className='group' preload={false}>
          {consolePreview}
        </Link>
      ) : (
        <div>{consolePreview}</div>
      )}
      <Link to={devices.nl10.to} className='group'>
        <DeviceFrame>
          <Printer className='h-[85%] w-[54%] object-contain drop-shadow-[0_8px_7px_#0003]' />
        </DeviceFrame>
        <DeviceCaption code={devices.nl10.code}>{devices.nl10.label()}</DeviceCaption>
      </Link>
      <a href={`#${devices.nl11.hash}`} className='group'>
        <DeviceFrame aria-hidden>
          <div data-nl11='' data-phase={props.panel.phase} className='pointer-events-none w-[76%]'>
            <PanelArtwork state={props.panel} />
          </div>
        </DeviceFrame>
        <DeviceCaption code={devices.nl11.code}>{devices.nl11.label()}</DeviceCaption>
      </a>
      <ExternalLink href={devices.nl12.href} className='group'>
        <DeviceFrame aria-hidden>
          <SignalMonitorPreview />
        </DeviceFrame>
        <DeviceCaption code={devices.nl12.code}>{devices.nl12.label()}</DeviceCaption>
      </ExternalLink>
    </div>
  )
}
