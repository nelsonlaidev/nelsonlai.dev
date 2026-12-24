import { css } from '@detent/ui/css'
import { Link } from '@tanstack/react-router'
import { MessageSquareIcon } from 'lucide-react'
import { useInView } from 'motion/react'
import { use, useEffect, useRef } from 'react'

import { actionStyle, primaryActionStyle } from '@/components/action-styles'
import { SiteControlsContext } from '@/components/main-layout'
import { infoHeading } from '@/features/pages/info-layout'
import { m } from '@/paraglide/messages'

import { Section } from './section'
import { drawCity } from './skyline'

export function AboutMe() {
  const dark = use(SiteControlsContext)?.dark
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const visible = useInView(canvasRef, { margin: '200px' })

  useEffect(() => {
    if (!visible) return

    const context = canvasRef.current?.getContext('2d')
    if (!context) return

    const paint = () => {
      if (!document.hidden) drawCity(context)
    }

    paint()
    document.addEventListener('visibilitychange', paint)
    const timer = setInterval(paint, 60_000)

    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', paint)
    }
  }, [visible, dark])

  return (
    <Section id='about' title={m.about_title()}>
      <div>
        <h2 className={infoHeading}>{m.about_title()}</h2>
        <p
          className={css({
            maxWidth: '[46ch]',
            marginBottom: '[2.04rem]',
            marginTop: '[1.4rem]',
            color: 'copy',
            textWrap: 'pretty',
            fontSize: '[1.16rem]',
            letterSpacing: '[-.019em]',
            lineHeight: 'copy',
            _mobile: { maxWidth: 'full' },
            '@media (width < 561px)': { fontSize: '[1.06rem]' },
          })}
        >
          {m.command_about()}
        </p>
        <div
          className={css({
            display: 'flex',
            gap: '[.82rem]',
            alignItems: 'center',
            flexWrap: 'wrap',
            '@media (width < 921px)': { gap: '2.5' },
          })}
        >
          <Link to='/about' className={actionStyle}>
            {m.studio_story_link()}
          </Link>
          <Link to='/guestbook' className={primaryActionStyle}>
            <MessageSquareIcon aria-hidden='true' />
            {m.home_site_guestbook()}
          </Link>
        </div>
      </div>
      <figure className={css({ width: 'full', marginInline: 'auto', _mobile: { maxWidth: 'md' } })}>
        <canvas aria-hidden='true' width='920' height='410' ref={canvasRef} className={css({ width: 'full' })} />
        <figcaption
          className={css({
            display: 'flex',
            gap: '2',
            justifyContent: 'space-between',
            marginTop: '4',
            color: 'muted-foreground',
            fontFamily: 'mono',
            fontSize: '[.84rem]',
            letterSpacing: 'label',
            lineHeight: 'normal',
          })}
        >
          <span>{m.common_hong_kong()}</span>
          <span>22°19′ N &nbsp; 114°10′ E</span>
        </figcaption>
      </figure>
    </Section>
  )
}
