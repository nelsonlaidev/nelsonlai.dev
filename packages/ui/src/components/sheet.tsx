import type { WithStringClassName } from '../types'

import { Dialog as SheetPrimitive } from '@base-ui/react/dialog'
import { css, cx } from '@detent/ui/css'
import { sheet } from '@detent/ui/recipes'
import { XIcon } from 'lucide-react'

import { Button } from './button'
import { useUITranslation } from './ui-provider'

const sheetStyles = sheet()

type SheetProps = SheetPrimitive.Root.Props

export function Sheet(props: SheetProps) {
  return <SheetPrimitive.Root data-slot='sheet' {...props} />
}

type SheetTriggerProps = SheetPrimitive.Trigger.Props

export function SheetTrigger(props: SheetTriggerProps) {
  return <SheetPrimitive.Trigger data-slot='sheet-trigger' {...props} />
}

type SheetCloseProps = SheetPrimitive.Close.Props

export function SheetClose(props: SheetCloseProps) {
  return <SheetPrimitive.Close data-slot='sheet-close' {...props} />
}

type SheetPortalProps = SheetPrimitive.Portal.Props

function SheetPortal(props: SheetPortalProps) {
  return <SheetPrimitive.Portal data-slot='sheet-portal' {...props} />
}

type SheetOverlayProps = WithStringClassName<SheetPrimitive.Backdrop.Props>

function SheetOverlay(props: SheetOverlayProps) {
  const { className, ...rest } = props

  return (
    <SheetPrimitive.Backdrop
      data-slot='sheet-overlay'
      className={cx(
        css({
          zIndex: 'overlay',
          transitionDuration: 'control',
          transitionProperty: 'opacity',
          transitionTimingFunction: 'default',
          _lowSpecificity: {
            inset: '0',
            position: 'fixed',
            backgroundColor: 'backdrop/35',
          },
          _dark: { backgroundColor: 'backdrop/65' },
          _endingStyle: { opacity: 0 },
          _startingStyle: { opacity: 0 },
          '@supports (backdrop-filter: blur(1px))': { backdropFilter: '[blur(4px)]' },
        }),
        className,
      )}
      {...rest}
    />
  )
}

type SheetContentProps = {
  side?: 'top' | 'right' | 'bottom' | 'left'
  showCloseButton?: boolean
  closeLabel?: string
} & WithStringClassName<SheetPrimitive.Popup.Props>

export function SheetContent(props: SheetContentProps) {
  const { className, children, side = 'right', showCloseButton = true, closeLabel: override, ...rest } = props
  const closeLabel = useUITranslation('close', override, showCloseButton)

  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Popup
        data-slot='sheet-content'
        data-side={side}
        className={cx(sheetStyles.content, className)}
        {...rest}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot='sheet-close'
            render={
              <Button variant='ghost' className={css({ position: 'absolute', right: '4', top: '4' })} size='icon-sm' />
            }
          >
            <XIcon aria-hidden='true' />
            <span className={css({ srOnly: true })}>{closeLabel}</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

type SheetHeaderProps = React.ComponentProps<'div'>

export function SheetHeader(props: SheetHeaderProps) {
  const { className, ...rest } = props

  return <div data-slot='sheet-header' className={cx(sheetStyles.header, className)} {...rest} />
}

type SheetFooterProps = React.ComponentProps<'div'>

export function SheetFooter(props: SheetFooterProps) {
  const { className, ...rest } = props

  return <div data-slot='sheet-footer' className={cx(sheetStyles.footer, className)} {...rest} />
}

type SheetTitleProps = WithStringClassName<SheetPrimitive.Title.Props>

export function SheetTitle(props: SheetTitleProps) {
  const { className, ...rest } = props

  return (
    <SheetPrimitive.Title
      data-slot='sheet-title'
      className={cx(
        css({
          _lowSpecificity: {
            color: 'foreground',
            textWrap: 'balance',
            fontFamily: 'heading',
            fontSize: 'lg',
            fontWeight: 'semibold',
            letterSpacing: 'tight',
            lineHeight: 'lg',
          },
        }),
        className,
      )}
      {...rest}
    />
  )
}

type SheetDescriptionProps = WithStringClassName<SheetPrimitive.Description.Props>

export function SheetDescription(props: SheetDescriptionProps) {
  const { className, ...rest } = props

  return (
    <SheetPrimitive.Description
      data-slot='sheet-description'
      className={cx(
        css({ _lowSpecificity: { color: 'muted-foreground', fontSize: 'sm', lineHeight: 'sm' } }),
        className,
      )}
      {...rest}
    />
  )
}
