import { Link } from '@tanstack/react-router'
import { cn } from 'cn'

export function Section(props: {
  id: 'projects' | 'blog' | 'about'
  title: string
  link?: string
  children: React.ReactNode
}) {
  const { id, title, link, children } = props

  return (
    <section
      id={id}
      className={cn(
        'relative border-t pt-14 pb-[5.4rem] before:absolute before:-top-1 before:left-0 before:h-1.75 before:w-px before:bg-(--detail) max-[1101px]:pt-12 max-[1101px]:pb-16 max-[801px]:pt-10 max-[801px]:pb-14',
        id === 'about' &&
          'grid grid-cols-[50%_40%] items-center justify-between max-[801px]:grid-cols-1 max-[801px]:gap-8',
      )}
    >
      {link && (
        <div className='mb-8 flex items-center justify-between gap-4 max-[801px]:mb-6 max-[561px]:gap-1.75'>
          <h2 className='text-[clamp(1.8rem,2.45vw,2.35rem)] leading-[1.22] font-[570] tracking-[-.04em] text-balance max-[561px]:text-[1.58rem] max-[376px]:text-[1.38rem]'>
            {title}
          </h2>
          <Link
            to={id === 'projects' ? '/projects' : '/blog'}
            className='shrink-0 border-b pt-1 text-[.94rem] font-[500] text-balance text-link hover:border-(--orange) hover:text-foreground max-[801px]:max-w-[40%] max-[561px]:text-[.88rem]'
          >
            {link}
          </Link>
        </div>
      )}
      {children}
    </section>
  )
}
