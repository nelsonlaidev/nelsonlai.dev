import type { WithStringClassName } from '../types'

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { cn } from '@nelsonlaidev/ui/cn'
import { XIcon } from 'lucide-react'

import { Button } from './button'
import { useUITranslation } from './ui-provider'

export { Dialog as DialogPrimitive } from '@base-ui/react/dialog'

type DialogProps = DialogPrimitive.Root.Props

export function Dialog(props: DialogProps) {
  return <DialogPrimitive.Root data-slot='dialog' {...props} />
}

type DialogTriggerProps = DialogPrimitive.Trigger.Props

export function DialogTrigger(props: DialogTriggerProps) {
  return <DialogPrimitive.Trigger data-slot='dialog-trigger' {...props} />
}

type DialogPortalProps = DialogPrimitive.Portal.Props

export function DialogPortal(props: DialogPortalProps) {
  return <DialogPrimitive.Portal data-slot='dialog-portal' {...props} />
}

type DialogCloseProps = DialogPrimitive.Close.Props

export function DialogClose(props: DialogCloseProps) {
  return <DialogPrimitive.Close data-slot='dialog-close' {...props} />
}

type DialogOverlayProps = WithStringClassName<DialogPrimitive.Backdrop.Props> & { panel?: boolean }

export function DialogOverlay(props: DialogOverlayProps) {
  const { className, panel, ...rest } = props

  return (
    <DialogPrimitive.Backdrop
      data-slot='dialog-overlay'
      className={
        panel
          ? cn('fixed inset-0 isolate z-50 bg-[#11111560] backdrop-blur-[5px]', className)
          : cn(
              'fixed inset-0 isolate z-50 bg-backdrop/35 duration-(--control) ease-detent supports-backdrop-filter:backdrop-blur-xs dark:bg-backdrop/65',
              'data-open:animate-enter data-closed:animate-exit',
              className,
            )
      }
      {...rest}
    />
  )
}

type DialogContentProps = {
  overlayClassName?: string
  /** Custom site panels own their dimensions and motion, including shared element transitions. */
  variant?: 'default' | 'panel'
  showCloseButton?: boolean
  closeLabel?: string
} & WithStringClassName<DialogPrimitive.Popup.Props>

export function DialogContent(props: DialogContentProps) {
  const {
    className,
    children,
    overlayClassName,
    variant = 'default',
    showCloseButton = true,
    closeLabel,
    ...rest
  } = props
  const label = useUITranslation('close', closeLabel, showCloseButton)

  return (
    <DialogPortal>
      <DialogOverlay panel={variant === 'panel'} className={overlayClassName} />
      <DialogPrimitive.Popup
        data-slot='dialog-content'
        data-variant={variant}
        className={
          variant === 'panel'
            ? cn(
                'fixed top-1/2 left-1/2 z-50 grid max-h-[88dvh] w-[min(92vw,33rem)] -translate-1/2 gap-6 overflow-y-auto overscroll-contain',
                'rounded-dialog border bg-background p-6 text-base text-foreground shadow-modal outline-none',
                className,
              )
            : cn(
                'fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-1/2 gap-6',
                'max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-2xl bg-popover p-5 text-sm text-popover-foreground shadow-dialog duration-(--control) ease-detent outline-none sm:p-6',
                'sm:max-w-md',
                'data-open:animate-enter data-open:[--enter-scale:.98]',
                'data-closed:animate-exit data-closed:[--exit-scale:.98]',
                className,
              )
        }
        {...rest}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot='dialog-close'
            render={<Button variant='ghost' className='absolute top-4 right-4' size='icon-sm' />}
          >
            <XIcon aria-hidden='true' />
            <span className='sr-only'>{label}</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

type DialogHeaderProps = React.ComponentProps<'div'>

export function DialogHeader(props: DialogHeaderProps) {
  const { className, ...rest } = props

  return <div data-slot='dialog-header' className={cn('flex min-w-0 flex-col gap-2 pe-8', className)} {...rest} />
}

type DialogFooterProps = {
  showCloseButton?: boolean
  closeLabel?: string
} & React.ComponentProps<'div'>

export function DialogFooter(props: DialogFooterProps) {
  const { className, showCloseButton = false, closeLabel, children, ...rest } = props
  const label = useUITranslation('close', closeLabel, showCloseButton)

  return (
    <div
      data-slot='dialog-footer'
      className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
      {...rest}
    >
      {children}
      {showCloseButton && <DialogPrimitive.Close render={<Button variant='outline' />}>{label}</DialogPrimitive.Close>}
    </div>
  )
}

type DialogTitleProps = WithStringClassName<DialogPrimitive.Title.Props>

export function DialogTitle(props: DialogTitleProps) {
  const { className, ...rest } = props

  return (
    <DialogPrimitive.Title
      data-slot='dialog-title'
      className={cn('font-sans text-lg/snug font-semibold tracking-tight text-balance', className)}
      {...rest}
    />
  )
}

type DialogDescriptionProps = WithStringClassName<DialogPrimitive.Description.Props>

export function DialogDescription(props: DialogDescriptionProps) {
  const { className, ...rest } = props

  return (
    <DialogPrimitive.Description
      data-slot='dialog-description'
      className={cn(
        'text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground',
        className,
      )}
      {...rest}
    />
  )
}
