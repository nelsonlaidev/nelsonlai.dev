import type { AvatarVariant } from '@detent/ui/recipes'
import type { WithStringClassName } from '../types'

import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'
import { css, cx } from '@detent/ui/css'
import { avatar } from '@detent/ui/recipes'

type AvatarProps = AvatarVariant & WithStringClassName<AvatarPrimitive.Root.Props>

export function Avatar(props: AvatarProps) {
  const { className, size = 'default', ...rest } = props

  return (
    <AvatarPrimitive.Root
      data-slot='avatar'
      data-size={size}
      className={cx(avatar({ size }).root, className)}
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
      className={cx(
        css({ _lowSpecificity: { aspectRatio: 'square', objectFit: 'cover', borderRadius: 'full', boxSize: 'full' } }),
        className,
      )}
      {...rest}
    />
  )
}

type AvatarFallbackProps = WithStringClassName<AvatarPrimitive.Fallback.Props>

export function AvatarFallback(props: AvatarFallbackProps) {
  const { className, ...rest } = props

  return <AvatarPrimitive.Fallback data-slot='avatar-fallback' className={cx(avatar().fallback, className)} {...rest} />
}

type AvatarBadgeProps = React.ComponentProps<'span'>

export function AvatarBadge(props: AvatarBadgeProps) {
  const { className, ...rest } = props

  return (
    <span
      data-slot='avatar-badge'
      className={cx(
        css({
          zIndex: '[10]',
          userSelect: 'none',
          _lowSpecificity: {
            display: 'inline-flex',
            position: 'absolute',
            bottom: '0',
            right: '0',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 'full',
            color: 'black',
            backgroundColor: 'signal',
            boxShadow: '[0 0 0 2px {colors.background}]',
          },
          ':where([data-slot=avatar])[data-size=default] &': { boxSize: '2.5', '& > svg': { boxSize: '2' } },
          ':where([data-slot=avatar])[data-size=lg] &': { boxSize: '3', '& > svg': { boxSize: '2' } },
          ':where([data-slot=avatar])[data-size=sm] &': { boxSize: '2', '& > svg': { display: 'none' } },
        }),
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
      className={cx(
        css({
          _lowSpecificity: {
            display: 'flex',
          },
          '& > :where(:not(:last-child))': { marginInlineEnd: '-2' },
          '& > [data-slot=avatar]': { boxShadow: '[0 0 0 2px {colors.background}]' },
        }),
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
      className={cx(
        css({
          _lowSpecificity: {
            display: 'flex',
            position: 'relative',
            alignItems: 'center',
            flexShrink: '0',
            justifyContent: 'center',
            borderRadius: 'full',
            boxSize: '8',
            color: 'copy',
            fontFamily: 'mono',
            fontSize: 'xs',
            fontWeight: 'medium',
            lineHeight: 'xs',
            backgroundColor: 'card',
            boxShadow: '[0 0 0 2px {colors.background}]',
          },
          ':where([data-slot=avatar-group]):has([data-size=lg]) &': { boxSize: '10', '& > svg': { boxSize: '5' } },
          ':where([data-slot=avatar-group]):has([data-size=sm]) &': { boxSize: '6', '& > svg': { boxSize: '3' } },
          '& > svg': { boxSize: '4' },
        }),
        className,
      )}
      {...rest}
    />
  )
}
