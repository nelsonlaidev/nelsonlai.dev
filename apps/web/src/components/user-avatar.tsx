import { cn } from '@nelsonlaidev/ui/cn'
import { Avatar, AvatarFallback } from '@nelsonlaidev/ui/components/avatar'

import {
  authorPath,
  authorViewBox,
  avatarColor,
  avatarSeedCount,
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

const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/u, 2)
    .map((part) => graphemeSegmenter.segment(part).containing(0)?.segment)
    .join('')
}

export function UserAvatar(props: UserAvatarProps) {
  const { id, name, avatarSeed, author: isAuthor, className, ...rest } = props

  if (!id && !isAuthor && (avatarSeed === null || avatarSeed === undefined)) {
    return (
      <Avatar className={cn('@container', className)} {...rest}>
        <AvatarFallback className='text-[40cqi]'>{getInitials(name)}</AvatarFallback>
      </Avatar>
    )
  }

  const seed =
    typeof avatarSeed === 'number'
      ? ((avatarSeed % avatarSeedCount) + avatarSeedCount) % avatarSeedCount
      : defaultAvatarSeed(id ?? '')
  const index = seed % visitorSprites.length
  const color = visitorColors[avatarColor(seed)]

  const author = isAuthor && (avatarSeed === null || avatarSeed === undefined)
  const path = author ? authorPath : visitorPath(index)

  return (
    <Avatar className={cn('rounded-lg after:hidden', className)} {...rest}>
      <svg
        role='img'
        aria-label={name}
        viewBox={author ? authorViewBox : '-3 -3 17 17'}
        className='size-full rounded-[inherit]'
        style={{ backgroundColor: author ? '#ff7946' : color }}
        shapeRendering='crispEdges'
      >
        <path fill={author ? '#271408' : '#162634'} fillRule='evenodd' d={path} />
      </svg>
    </Avatar>
  )
}
