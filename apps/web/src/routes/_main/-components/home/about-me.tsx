import { Link } from '@tanstack/react-router'
import { cn } from 'cn'
import { MessageSquareIcon } from 'lucide-react'
import { useInView } from 'motion/react'
import { use, useEffect, useRef } from 'react'

import { actionStyle, primaryStyle } from '@/components/action-styles'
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
        <p className='mt-[1.4rem] mb-[2.04rem] max-w-[46ch] text-[1.16rem]/[1.55] tracking-[-.019em] text-pretty text-link max-[801px]:max-w-full max-[561px]:text-[1.06rem]'>
          {m.command_about()}
        </p>
        <div className='flex flex-wrap items-center gap-[.82rem] max-[921px]:gap-2.5'>
          <Link to='/about' className={actionStyle}>
            {m.studio_story_link()}
          </Link>
          <Link to='/guestbook' className={cn(actionStyle, primaryStyle)}>
            <MessageSquareIcon aria-hidden='true' />
            {m.home_site_guestbook()}
          </Link>
        </div>
      </div>
      <figure className='mx-auto w-full max-[801px]:max-w-md'>
        <canvas aria-hidden='true' width='920' height='410' ref={canvasRef} className='w-full' />
        <figcaption className='mt-4 flex justify-between gap-2 font-mono text-[.84rem]/[normal] tracking-[-.02em] text-muted-foreground'>
          <span>{m.common_hong_kong()}</span>
          <span>22°19′ N &nbsp; 114°10′ E</span>
        </figcaption>
      </figure>
    </Section>
  )
}
