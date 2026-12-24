import type { WithStringClassName } from '../types'

import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import { css, cx } from '@detent/ui/css'

import { Button } from './button'

type AlertDialogProps = AlertDialogPrimitive.Root.Props

export function AlertDialog(props: AlertDialogProps) {
  return <AlertDialogPrimitive.Root data-slot='alert-dialog' {...props} />
}

type AlertDialogTriggerProps = AlertDialogPrimitive.Trigger.Props

export function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  return <AlertDialogPrimitive.Trigger data-slot='alert-dialog-trigger' {...props} />
}

type AlertDialogPortalProps = AlertDialogPrimitive.Portal.Props

export function AlertDialogPortal(props: AlertDialogPortalProps) {
  return <AlertDialogPrimitive.Portal data-slot='alert-dialog-portal' {...props} />
}

type AlertDialogOverlayProps = WithStringClassName<AlertDialogPrimitive.Backdrop.Props>

export function AlertDialogOverlay(props: AlertDialogOverlayProps) {
  const { className, ...rest } = props

  return (
    <AlertDialogPrimitive.Backdrop
      data-slot='alert-dialog-overlay'
      className={cx(
        css({
          zIndex: 'overlay',
          inset: '0',
          position: 'fixed',
          backgroundColor: 'backdrop/35',
          transitionDuration: 'control',
          transitionTimingFunction: 'detent',
          isolation: 'isolate',
          _dark: { backgroundColor: 'backdrop/65' },
          '@supports (backdrop-filter: blur(1px))': { backdropFilter: '[blur(4px)]' },
          _closed: { animation: 'exit' },
          _open: { animation: 'enter' },
        }),
        className,
      )}
      {...rest}
    />
  )
}

type AlertDialogContentProps = {
  size?: 'default' | 'sm'
} & WithStringClassName<AlertDialogPrimitive.Popup.Props>

export function AlertDialogContent(props: AlertDialogContentProps) {
  const { className, size = 'default', ...rest } = props

  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Popup
        data-slot='alert-dialog-content'
        data-size={size}
        className={cx(
          css({
            display: 'grid',
            zIndex: 'overlay',
            position: 'fixed',
            left: '[50%]',
            top: '[50%]',
            translate: '[-50% -50%]',
            gap: '6',
            borderRadius: '2xl',
            width: 'full',
            maxHeight: '[calc(100dvh - 2rem)]',
            padding: '5',
            color: 'popover-foreground',
            backgroundColor: 'popover',
            boxShadow: 'dialog',
            overscrollBehavior: 'contain',
            overflowY: 'auto',
            transitionDuration: 'control',
            transitionTimingFunction: 'detent',
            outlineStyle: 'none',
            sm: { padding: '6', '&[data-size=default]': { maxWidth: 'lg' } },
            '&[data-size=default]': { maxWidth: 'xs' },
            '&[data-size=sm]': { maxWidth: 'xs' },
            _closed: { animation: 'exit', '--exit-scale': '0.98' },
            _open: { animation: 'enter', '--enter-scale': '0.98' },
          }),
          className,
        )}
        {...rest}
      />
    </AlertDialogPortal>
  )
}

type AlertDialogHeaderProps = React.ComponentProps<'div'>

export function AlertDialogHeader(props: AlertDialogHeaderProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='alert-dialog-header'
      className={cx(
        css({
          display: 'grid',
          gap: '1.5',
          gridTemplateRows: 'auto 1fr',
          textAlign: 'center',
          placeItems: 'center',
          '&:has([data-slot=alert-dialog-media])': { columnGap: '6', gridTemplateRows: 'auto auto 1fr' },
          sm: {
            ':where([data-slot=alert-dialog-content])[data-size=default] &': {
              textAlign: 'left',
              placeItems: 'start',
              '&:has([data-slot=alert-dialog-media])': {
                gridTemplateRows: 'auto 1fr',
              },
            },
          },
        }),
        className,
      )}
      {...rest}
    />
  )
}

type AlertDialogFooterProps = React.ComponentProps<'div'>

export function AlertDialogFooter(props: AlertDialogFooterProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='alert-dialog-footer'
      className={cx(
        css({
          display: 'flex',
          gap: '2',
          flexDirection: 'column-reverse',
          ':where([data-slot=alert-dialog-content])[data-size=sm] &': {
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          },
          sm: { flexDirection: 'row', justifyContent: 'flex-end' },
        }),
        className,
      )}
      {...rest}
    />
  )
}

type AlertDialogMediaProps = React.ComponentProps<'div'>

export function AlertDialogMedia(props: AlertDialogMediaProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='alert-dialog-media'
      className={cx(
        css({
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 'xl',
          borderWidth: '1px',
          boxSize: '12',
          marginBottom: '2',
          backgroundColor: 'surface',
          sm: { ':where([data-slot=alert-dialog-content])[data-size=default] &': { gridRow: 'span 2 / span 2' } },
          '& > :where(svg)': { boxSize: '8' },
        }),
        className,
      )}
      {...rest}
    />
  )
}

type AlertDialogTitleProps = WithStringClassName<React.ComponentProps<typeof AlertDialogPrimitive.Title>>

export function AlertDialogTitle(props: AlertDialogTitleProps) {
  const { className, ...rest } = props

  return (
    <AlertDialogPrimitive.Title
      data-slot='alert-dialog-title'
      className={cx(
        css({
          textWrap: 'balance',
          fontFamily: 'heading',
          fontSize: 'lg',
          fontWeight: 'semibold',
          letterSpacing: 'tight',
          lineHeight: 'lg',
          sm: {
            '[data-slot=alert-dialog-content][data-size=default]:has([data-slot=alert-dialog-media]) &': {
              gridColumnStart: '2',
            },
          },
        }),
        className,
      )}
      {...rest}
    />
  )
}

type AlertDialogDescriptionProps = WithStringClassName<React.ComponentProps<typeof AlertDialogPrimitive.Description>>

export function AlertDialogDescription(props: AlertDialogDescriptionProps) {
  const { className, ...rest } = props

  return (
    <AlertDialogPrimitive.Description
      data-slot='alert-dialog-description'
      className={cx(
        css({
          color: 'muted-foreground',
          textWrap: 'balance',
          fontSize: 'sm',
          lineHeight: 'sm',
          md: { textWrap: 'pretty' },
          '& a': { textUnderlineOffset: '3px', textDecorationLine: 'underline' },
          '@media (hover: hover)': { '& a:hover': { color: 'foreground' } },
        }),
        className,
      )}
      {...rest}
    />
  )
}

type AlertDialogActionProps = React.ComponentProps<typeof Button>

export function AlertDialogAction(props: AlertDialogActionProps) {
  const { className, ...rest } = props

  return <Button data-slot='alert-dialog-action' className={className} {...rest} />
}

type AlertDialogCancelProps = AlertDialogPrimitive.Close.Props &
  Pick<React.ComponentProps<typeof Button>, 'variant' | 'size'>

export function AlertDialogCancel(props: AlertDialogCancelProps) {
  const { className, variant = 'outline', size = 'default', ...rest } = props

  return (
    <AlertDialogPrimitive.Close
      data-slot='alert-dialog-cancel'
      className={className}
      render={<Button variant={variant} size={size} />}
      {...rest}
    />
  )
}
