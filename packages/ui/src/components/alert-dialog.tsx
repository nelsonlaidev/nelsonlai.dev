import type { WithStringClassName } from '../types'

import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import { cn } from '@nelsonlaidev/ui/cn'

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
      className={cn(
        'fixed inset-0 isolate z-50 bg-backdrop/35 duration-(--control) ease-detent dark:bg-backdrop/65',
        'supports-backdrop-filter:backdrop-blur-xs',
        'data-open:animate-enter',
        'data-closed:animate-exit',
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
        className={cn(
          'group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-full -translate-1/2 gap-6 overflow-y-auto overscroll-contain rounded-2xl bg-popover p-5 text-popover-foreground shadow-dialog duration-(--control) ease-detent outline-none sm:p-6',
          'max-w-xs',
          'sm:data-[size=default]:max-w-lg',
          'data-open:animate-enter data-open:[--enter-scale:.98]',
          'data-closed:animate-exit data-closed:[--exit-scale:.98]',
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
      className={cn(
        'grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center',
        'has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-6',
        'sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left',
        'sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]',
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
      className={cn(
        'flex flex-col-reverse gap-2',
        'group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2',
        'sm:flex-row sm:justify-end',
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
      className={cn(
        'mb-2 inline-flex size-12 items-center justify-center rounded-xl border bg-surface',
        'sm:group-data-[size=default]/alert-dialog-content:row-span-2',
        "*:[svg:not([class*='size-'])]:size-8",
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
      className={cn(
        'font-sans text-lg font-semibold tracking-tight text-balance',
        'sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2',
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
      className={cn(
        'text-sm text-balance text-muted-foreground',
        'md:text-pretty',
        '*:[a]:underline *:[a]:underline-offset-3',
        '*:[a]:hover:text-foreground',
        className,
      )}
      {...rest}
    />
  )
}

type AlertDialogActionProps = React.ComponentProps<typeof Button>

export function AlertDialogAction(props: AlertDialogActionProps) {
  const { className, ...rest } = props

  return <Button data-slot='alert-dialog-action' className={cn(className)} {...rest} />
}

type AlertDialogCancelProps = AlertDialogPrimitive.Close.Props &
  Pick<React.ComponentProps<typeof Button>, 'variant' | 'size'>

export function AlertDialogCancel(props: AlertDialogCancelProps) {
  const { className, variant = 'outline', size = 'default', ...rest } = props

  return (
    <AlertDialogPrimitive.Close
      data-slot='alert-dialog-cancel'
      className={cn(className)}
      render={<Button variant={variant} size={size} />}
      {...rest}
    />
  )
}
