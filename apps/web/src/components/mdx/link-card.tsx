import { SiGithub } from '@icons-pack/react-simple-icons'
import { BlurImage } from '@nelsonlaidev/ui/components/blur-image'
import { ExternalLink, ExternalLinkArrow } from '@nelsonlaidev/ui/components/external-link'
import { ExternalLinkIcon } from 'lucide-react'
import contentImages from 'virtual:content-artwork'

type LinkCardProps = { href: string; hostname: string; title: string } | { repository: string }

export function LinkCard(props: LinkCardProps) {
  if ('repository' in props) {
    const { repository } = props

    return (
      <ExternalLink
        data-repository=''
        href={`https://github.com/${repository}`}
        className='not-prose mt-[1.28em] flex items-center gap-[.88rem] rounded-[11px] border border-edge bg-panel px-[1.2rem] py-4 text-[.92em] leading-normal font-[520] wrap-anywhere text-foreground hover:border-edge-hover max-[801px]:gap-[.65rem] max-[801px]:p-[.88rem] max-[801px]:text-[.85em]'
      >
        <SiGithub aria-hidden='true' className='size-[1.4rem] shrink-0' />
        <span>{repository}</span>
        <ExternalLinkIcon
          aria-hidden='true'
          className='ml-auto h-[1.4rem] w-[1.03rem] shrink-0 text-muted-foreground group-hover/external-link:text-signal-ink'
        />
      </ExternalLink>
    )
  }

  const { href, hostname, title } = props

  return (
    <div className='not-prose flex justify-center'>
      <ExternalLink
        href={href}
        className='my-8 flex min-w-0 items-center justify-center gap-4 rounded-xl border p-4 transition-[background-color] ease-linear hover:bg-accent motion-reduce:transition-none'
      >
        <BlurImage
          src={`/images/website-icons/${hostname}.png`}
          srcSet={contentImages[`/images/website-icons/${hostname}.png`]}
          sizes='48px'
          className='shrink-0 rounded-lg'
          width={48}
          height={48}
          alt=''
        />
        <div className='min-w-0'>
          <div className='font-strong wrap-anywhere'>{title}</div>
          <div className='text-sm wrap-anywhere text-muted-foreground'>{href}</div>
        </div>
        <ExternalLinkArrow className='size-5 shrink-0 text-signal-ink' />
      </ExternalLink>
    </div>
  )
}
