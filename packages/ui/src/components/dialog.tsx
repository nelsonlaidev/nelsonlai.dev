import type { WithStringClassName } from '../types'

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { css, cx } from '@detent/ui/css'
import { dialog } from '@detent/ui/recipes'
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
      className={cx(dialog({ variant: panel ? 'panel' : 'default' }).overlay, className)}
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
        className={cx(dialog({ variant }).content, className)}
        {...rest}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot='dialog-close'
            render={
              <Button variant='ghost' className={css({ position: 'absolute', right: '4', top: '4' })} size='icon-sm' />
            }
          >
            <XIcon aria-hidden='true' />
            <span className={css({ srOnly: true })}>{label}</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

type DialogHeaderProps = React.ComponentProps<'div'>

export function DialogHeader(props: DialogHeaderProps) {
  const { className, ...rest } = props

  return <div data-slot='dialog-header' className={cx(dialog().header, className)} {...rest} />
}

type DialogFooterProps = {
  showCloseButton?: boolean
  closeLabel?: string
} & React.ComponentProps<'div'>

export function DialogFooter(props: DialogFooterProps) {
  const { className, showCloseButton = false, closeLabel, children, ...rest } = props
  const label = useUITranslation('close', closeLabel, showCloseButton)

  return (
    <div data-slot='dialog-footer' className={cx(dialog().footer, className)} {...rest}>
      {children}
      {showCloseButton && <DialogPrimitive.Close render={<Button variant='outline' />}>{label}</DialogPrimitive.Close>}
    </div>
  )
}

type DialogTitleProps = WithStringClassName<DialogPrimitive.Title.Props>

export function DialogTitle(props: DialogTitleProps) {
  const { className, ...rest } = props

  return <DialogPrimitive.Title data-slot='dialog-title' className={cx(dialog().title, className)} {...rest} />
}

type DialogDescriptionProps = WithStringClassName<DialogPrimitive.Description.Props>

export function DialogDescription(props: DialogDescriptionProps) {
  const { className, ...rest } = props

  return (
    <DialogPrimitive.Description
      data-slot='dialog-description'
      className={cx(dialog().description, className)}
      {...rest}
    />
  )
}
