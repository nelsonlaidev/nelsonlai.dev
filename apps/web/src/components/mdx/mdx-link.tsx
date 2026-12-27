import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
import { Link } from '@tanstack/react-router'

type MdxLinkProps = React.ComponentProps<'a'>

export function MdxLink(props: MdxLinkProps) {
  const { children, href, ...rest } = props

  if (href && (/^https?:\/\//i.test(href) || href.startsWith('//'))) {
    return (
      <ExternalLink href={href} {...rest}>
        {children}
      </ExternalLink>
    )
  }

  // Preserve native download behavior, encoded assets and authored query strings.
  if (href?.startsWith('/') && !rest.download && !/[?#]|\.[\w-]+$|^\/(?:api|images|fonts|files)\//.test(href)) {
    return (
      <Link to={href} {...rest}>
        {children}
      </Link>
    )
  }

  return (
    <a href={href} {...rest}>
      {children}
    </a>
  )
}
