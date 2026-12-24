import { BlurImage } from '@detent/ui/components/blur-image'
import { ExternalLink, ExternalLinkArrow } from '@detent/ui/components/external-link'
import { css, cx } from '@detent/ui/css'
import { SiGithub } from '@icons-pack/react-simple-icons'
import { ExternalLinkIcon } from 'lucide-react'

type LinkCardProps = { href: string; hostname: string; title: string } | { repository: string }

export function LinkCard(props: LinkCardProps) {
  if ('repository' in props) {
    const { repository } = props

    return (
      <ExternalLink
        data-repository=''
        href={`https://github.com/${repository}`}
        className={cx(
          'not-prose',
          css({
            display: 'flex',
            gap: '[.88rem]',
            alignItems: 'center',
            borderColor: 'var(--edge)',
            borderRadius: '[11px]',
            borderWidth: '1px',
            marginTop: '[1.28em]',
            paddingInline: '[1.2rem]',
            paddingBlock: '4',
            color: 'foreground',
            fontSize: '[.92em]',
            fontWeight: '[520]',
            lineHeight: 'body',
            backgroundColor: 'panel',
            overflowWrap: 'anywhere',
            _hover: { borderColor: 'var(--edge-hover)' },
            _mobile: { gap: '[.65rem]', padding: '[.88rem]', fontSize: '[.85em]' },
          }),
        )}
      >
        <SiGithub aria-hidden='true' className={css({ flexShrink: '0', boxSize: '[1.4rem]' })} />
        <span>{repository}</span>
        <ExternalLinkIcon
          aria-hidden='true'
          className={css({
            flexShrink: '0',
            width: '[1.03rem]',
            height: '[1.4rem]',
            marginLeft: 'auto',
            color: 'muted-foreground',
            '@media (hover: hover)': { ':where([data-slot=external-link]):hover &': { color: 'signal-ink' } },
          })}
        />
      </ExternalLink>
    )
  }

  const { href, hostname, title } = props

  return (
    <div className={cx('not-prose', css({ display: 'flex', justifyContent: 'center' }))}>
      <ExternalLink
        href={href}
        className={css({
          display: 'flex',
          gap: '4',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 'xl',
          borderWidth: '1px',
          minWidth: '0',
          marginBlock: '8',
          padding: '4',
          transitionDuration: 'normal',
          transitionProperty: 'background-color',
          transitionTimingFunction: 'linear',
          _hover: { backgroundColor: 'accent' },
          _motionReduce: { transitionProperty: 'none' },
        })}
      >
        <BlurImage
          src={`/images/website-icons/${hostname}.png`}
          className={css({ flexShrink: '0', borderRadius: 'lg' })}
          width={48}
          height={48}
          alt=''
        />
        <div className={css({ minWidth: '0' })}>
          <div className={css({ fontWeight: 'strong', overflowWrap: 'anywhere' })}>{title}</div>
          <div
            className={css({ color: 'muted-foreground', fontSize: 'sm', lineHeight: 'sm', overflowWrap: 'anywhere' })}
          >
            {href}
          </div>
        </div>
        <ExternalLinkArrow className={css({ flexShrink: '0', boxSize: '5', color: 'signal-ink' })} />
      </ExternalLink>
    </div>
  )
}
