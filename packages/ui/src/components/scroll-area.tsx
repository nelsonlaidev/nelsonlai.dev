import type { WithStringClassName } from '../types'

import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area'
import { css, cx } from '@detent/ui/css'

type ScrollAreaProps = WithStringClassName<ScrollAreaPrimitive.Root.Props>

export function ScrollArea(props: ScrollAreaProps) {
  const { className, children, ...rest } = props

  return (
    <ScrollAreaPrimitive.Root
      data-slot='scroll-area'
      className={cx(css({ _lowSpecificity: { position: 'relative' } }), className)}
      {...rest}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot='scroll-area-viewport'
        className={css({ borderRadius: 'inherit', boxSize: 'full', _focusVisible: { outlineOffset: '[-2px]' } })}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

type ScrollBarProps = WithStringClassName<ScrollAreaPrimitive.Scrollbar.Props>

export function ScrollBar(props: ScrollBarProps) {
  const { className, orientation = 'vertical', ...rest } = props

  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot='scroll-area-scrollbar'
      data-orientation={orientation}
      orientation={orientation}
      className={cx(
        css({
          touchAction: 'none',
          userSelect: 'none',
          transitionDuration: 'normal',
          transitionProperty: 'background-color, border-color',
          transitionTimingFunction: 'default',
          _lowSpecificity: {
            display: 'flex',
            padding: '0.5',
          },
          _horizontal: { flexDirection: 'column', borderTopColor: 'transparent', borderTopWidth: '1px', height: '2.5' },
          _vertical: { borderLeftColor: 'transparent', borderLeftWidth: '1px', width: '2.5', height: 'full' },
        }),
        className,
      )}
      {...rest}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot='scroll-area-thumb'
        className={css({
          position: 'relative',
          flex: '1',
          borderRadius: 'full',
          backgroundColor: 'foreground/25',
          transitionDuration: 'normal',
          transitionProperty:
            'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke',
          transitionTimingFunction: 'default',
          _hover: { backgroundColor: 'foreground/45' },
        })}
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
}
