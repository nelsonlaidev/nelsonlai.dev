import { Avatar, AvatarFallback } from '@detent/ui/components/avatar'
import { css, cx } from '@detent/ui/css'
import { getInitials } from '@detent/utils'

import {
  authorPath,
  authorViewBox,
  avatarColor,
  defaultAvatarSeed,
  visitorColors,
  visitorPath,
  visitorSprites,
} from '@/lib/pixel-avatar'

type UserAvatarProps = React.ComponentProps<typeof Avatar> & {
  id?: string
  name: string
  avatarSeed?: number | null
  author?: boolean
}

export function UserAvatar(props: UserAvatarProps) {
  const { id, name, avatarSeed, author: isAuthor, className, ...rest } = props

  if (!id && !isAuthor && (avatarSeed === null || avatarSeed === undefined)) {
    return (
      <Avatar className={cx(css({ containerType: 'inline-size' }), className)} {...rest}>
        <AvatarFallback className={css({ fontSize: '[40cqi]' })}>{getInitials(name)}</AvatarFallback>
      </Avatar>
    )
  }

  const count = visitorSprites.length * visitorColors.length
  const seed = typeof avatarSeed === 'number' ? ((avatarSeed % count) + count) % count : defaultAvatarSeed(id ?? '')
  const index = seed % visitorSprites.length
  const color = visitorColors[avatarColor(seed)]

  const author = isAuthor && (avatarSeed === null || avatarSeed === undefined)
  const path = author ? authorPath : visitorPath(index)

  return (
    <Avatar
      className={cx(css({ _lowSpecificity: { borderRadius: 'lg', _after: { display: 'none' } } }), className)}
      {...rest}
    >
      <svg
        role='img'
        aria-label={name}
        viewBox={author ? authorViewBox : '-3 -3 17 17'}
        className={css({ borderRadius: 'inherit', boxSize: 'full' })}
        style={{ backgroundColor: author ? '#ff7946' : color }}
        shapeRendering='crispEdges'
      >
        <path fill={author ? '#271408' : '#162634'} fillRule='evenodd' d={path} />
      </svg>
    </Avatar>
  )
}
