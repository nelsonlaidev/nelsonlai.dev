import type { WithStringClassName } from '../types'

import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'
import { cn } from '@nelsonlaidev/ui/cn'

type AvatarProps = {
  size?: 'default' | 'sm' | 'lg'
} & WithStringClassName<AvatarPrimitive.Root.Props>

export function Avatar(props: AvatarProps) {
  const { className, size = 'default', ...rest } = props

  return (
    <AvatarPrimitive.Root
      data-slot='avatar'
      data-size={size}
      className={cn(
        'group/avatar relative flex size-8 shrink-0 rounded-full select-none',
        'after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:border after:border-foreground/10',
        'data-[size=lg]:size-10 data-[size=sm]:size-6',
        className,
      )}
      {...rest}
    />
  )
}

type AvatarImageProps = WithStringClassName<AvatarPrimitive.Image.Props>

export function AvatarImage(props: AvatarImageProps) {
  const { className, ...rest } = props

  return (
    <AvatarPrimitive.Image
      data-slot='avatar-image'
      className={cn('aspect-square size-full rounded-full object-cover', className)}
      {...rest}
    />
  )
}

type AvatarFallbackProps = WithStringClassName<AvatarPrimitive.Fallback.Props>

export function AvatarFallback(props: AvatarFallbackProps) {
  const { className, ...rest } = props

  return (
    <AvatarPrimitive.Fallback
      data-slot='avatar-fallback'
      className={cn(
        'flex size-full items-center justify-center rounded-full bg-card font-mono text-xs font-medium text-copy',
        'group-data-[size=sm]/avatar:text-[.625rem]',
        className,
      )}
      {...rest}
    />
  )
}

type AvatarBadgeProps = React.ComponentProps<'span'>

export function AvatarBadge(props: AvatarBadgeProps) {
  const { className, ...rest } = props

  return (
    <span
      data-slot='avatar-badge'
      className={cn(
        'absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-signal text-black ring-2 ring-background select-none',
        'group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden',
        'group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2',
        'group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2',
        className,
      )}
      {...rest}
    />
  )
}

type AvatarGroupProps = React.ComponentProps<'div'>

export function AvatarGroup(props: AvatarGroupProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='avatar-group'
      className={cn(
        'group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background',
        className,
      )}
      {...rest}
    />
  )
}

type AvatarGroupCountProps = React.ComponentProps<'div'>

export function AvatarGroupCount(props: AvatarGroupCountProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='avatar-group-count'
      className={cn(
        'relative flex size-8 shrink-0 items-center justify-center rounded-full bg-card font-mono text-xs font-medium text-copy ring-2 ring-background',
        'group-has-data-[size=lg]/avatar-group:size-10',
        'group-has-data-[size=sm]/avatar-group:size-6',
        '[&>svg]:size-4',
        'group-has-data-[size=lg]/avatar-group:[&>svg]:size-5',
        'group-has-data-[size=sm]/avatar-group:[&>svg]:size-3',
        className,
      )}
      {...rest}
    />
  )
}
