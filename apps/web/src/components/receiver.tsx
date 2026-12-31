import { Receiver as SignalReceiver } from '@nelsonlaidev/devices/nl08'
import { cn } from '@nelsonlaidev/ui/cn'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowLeftIcon, RefreshCcwIcon, SearchIcon } from 'lucide-react'
import { use, useEffect, useRef } from 'react'

import { actionStyle, primaryActionStyle } from '@/components/action-styles'
import { infoStage, pageWidth } from '@/features/pages/info-layout'
import { visitorColors, visitorSprites } from '@/lib/pixel-avatar'
import { m } from '@/paraglide/messages'

import { SiteControlsContext } from './main-layout'

export function Receiver(props: { retry?: () => void }) {
  const { retry } = props
  const controls = use(SiteControlsContext)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const navigate = useNavigate()
  const fault = !!retry
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [])
  return (
    <section
      data-receiver=''
      className={cn(
        pageWidth,
        'grid min-h-[clamp(39rem,78svh,54rem)] grid-cols-[45%_55%] items-center pt-[clamp(2.25rem,5.6vh,5.5rem)] pb-[clamp(4rem,8vh,7.5rem)] max-[1051px]:min-h-144 max-[801px]:grid-cols-1 max-[801px]:gap-[1.85rem] max-[801px]:pt-11 max-[801px]:pb-14',
      )}
    >
      <SignalReceiver
        retry={retry}
        stageClassName={infoStage}
        visitorColors={visitorColors}
        visitorSprites={visitorSprites}
        labels={{
          commandOpen: m.command_open(),
          error: m.common_error(),
          retry: m.common_retry(),
          faultCode: m.fault_code(),
          faultPattern: m.fault_pattern(),
          faultRestarting: m.fault_restarting(),
          faultTitle: m.fault_title(),
          faultTune: m.fault_tune(),
          faultWave: m.fault_wave(),
          navBlog: m.nav_blog(),
          navGuestbook: m.nav_guestbook(),
          navHome: m.nav_home(),
          empty: m.receiver_empty(),
          play: m.receiver_play(),
          tune: m.receiver_tune(),
        }}
        onOpen={async (scene) => {
          await (scene === 'scout'
            ? navigate({ to: '/projects/$slug', params: { slug: 'scoutly' } })
            : navigate({ to: ({ harbour: '/', cartridge: '/blog', visitors: '/guestbook' } as const)[scene] }))
        }}
      >
        {(play, restarting) => (
          <div className='relative z-1 pb-[.1rem] max-[801px]:text-center'>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className={cn(
                'ml-[-.056em] font-heading tracking-display text-balance wrap-anywhere outline-none cjk:tracking-normal',
                fault
                  ? 'text-[clamp(3rem,6.42vw,5.9rem)] max-[801px]:text-[clamp(2.35rem,12vw,4.7rem)] min-[801px]:[&:lang(ja)]:text-[min(4.6vw,4rem)]'
                  : 'text-[clamp(4.15rem,7.05vw,6.2rem)] max-[801px]:text-[clamp(3rem,13.8vw,5rem)] min-[801px]:[&:lang(ja)]:text-[min(4.5vw,4rem)]',
                'leading-display max-[801px]:[&:lang(ja)]:text-[min(9.6vw,3.4rem)]',
              )}
            >
              {fault ? m.fault_title() : m.receiver_title()}
              <span className='ml-[.063em] inline-block size-[.117em] rounded-[20%] bg-orange' />
            </h1>
            <p className='mt-[1.4rem] mb-[2.04rem] max-w-[min(95%,21em)] text-[clamp(1.12rem,1.53vw,1.39rem)] leading-copy tracking-[-.019em] text-balance text-copy max-[921px]:text-[1.085rem] max-[801px]:mx-auto max-[801px]:mt-4 max-[801px]:mb-[1.42rem] max-[801px]:max-w-[23em] max-[801px]:text-[1.1rem] max-[561px]:text-[1.04rem]/[1.56]'>
              {fault ? m.fault_description() : m.receiver_description()}
            </p>
            <div className='flex flex-wrap items-center gap-[.82rem] max-[921px]:gap-2.5 max-[801px]:justify-center'>
              {fault && (
                <button type='button' className={primaryActionStyle} disabled={restarting} onClick={play}>
                  <RefreshCcwIcon aria-hidden='true' />
                  {m.common_retry()}
                </button>
              )}
              <Link to='/' className={fault ? actionStyle : primaryActionStyle}>
                <ArrowLeftIcon aria-hidden='true' />
                {m.receiver_home()}
              </Link>
              {!fault && controls && (
                <button
                  type='button'
                  className={actionStyle}
                  onClick={() => {
                    controls.setPanel('search')
                  }}
                >
                  <SearchIcon aria-hidden='true' />
                  {m.receiver_search()}
                </button>
              )}
            </div>
          </div>
        )}
      </SignalReceiver>
    </section>
  )
}
