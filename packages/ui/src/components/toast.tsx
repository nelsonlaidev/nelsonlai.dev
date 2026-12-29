import type { WithStringClassName } from '../types'

import { Toast as ToastPrimitive } from '@base-ui/react/toast'
import { cn } from '@nelsonlaidev/ui/cn'
import { CircleCheckIcon, InfoIcon, OctagonXIcon, TriangleAlertIcon, XIcon } from 'lucide-react'
import { useEffect } from 'react'

import { Button } from './button'
import { Spinner } from './spinner'
import { useUITranslation } from './ui-provider'

const manager = ToastPrimitive.createToastManager()

// Repeated site notices refresh the same toast. Rich notices can supply their own event ID.
export const toast: typeof manager = {
  ...manager,
  add(options) {
    const { id, title, type } = options
    if (id || typeof title !== 'string' || options.actionProps || options.description) return manager.add(options)

    return manager.add({ ...options, id: JSON.stringify([type, title]) })
  },
}

type ToastProviderProps = ToastPrimitive.Provider.Props

export function ToastProvider(props: ToastProviderProps) {
  return <ToastPrimitive.Provider data-slot='toast-provider' {...props} />
}

type ToastPortalProps = ToastPrimitive.Portal.Props

export function ToastPortal(props: ToastPortalProps) {
  return <ToastPrimitive.Portal data-slot='toast-portal' {...props} />
}

type ToastViewportProps = WithStringClassName<ToastPrimitive.Viewport.Props>

export function ToastViewport(props: ToastViewportProps) {
  const { className, ...rest } = props

  return (
    <ToastPrimitive.Viewport
      data-slot='toast-viewport'
      className={cn(
        'pointer-events-none fixed inset-x-4 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-(--ui-toast-layer) mx-auto w-auto max-w-sm outline-none',
        className,
      )}
      {...rest}
    />
  )
}

type ToastProps = WithStringClassName<ToastPrimitive.Root.Props>

export function Toast(props: ToastProps) {
  const { className, ...rest } = props

  return (
    <ToastPrimitive.Root
      data-slot='toast'
      className={cn(
        'group/toast pointer-events-auto absolute bottom-0 left-1/2 z-[calc(1000-var(--toast-index))] w-max max-w-full origin-bottom -translate-x-1/2 rounded-[11px] border bg-popover text-popover-foreground shadow-float will-change-transform select-none',
        '[--gap:0.75rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]',
        'h-(--height) transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))]',
        '[transition:transform_330ms_cubic-bezier(0.22,1,0.36,1),opacity_330ms,height_150ms]',
        'after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full',
        'data-expanded:h-(--toast-height) data-expanded:transform-[translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]',
        'data-limited:opacity-0 data-starting-style:transform-[translateY(150%)]',
        '[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:transform-[translateY(150%)]',
        'data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+150%))]',
        'data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]',
        'data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]',
        'data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-150%))]',
        'data-expanded:data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+150%))]',
        'data-expanded:data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]',
        'data-expanded:data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]',
        'data-expanded:data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-150%))]',
        className,
      )}
      {...rest}
    />
  )
}

type ToastContentProps = WithStringClassName<ToastPrimitive.Content.Props>

export function ToastContent(props: ToastContentProps) {
  const { className, ...rest } = props

  return (
    <ToastPrimitive.Content
      data-slot='toast-content'
      className={cn(
        'flex h-full items-center gap-2.5 overflow-hidden p-3 transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] sm:gap-3 sm:px-4',
        'data-behind:opacity-0',
        'data-expanded:opacity-100',
        className,
      )}
      {...rest}
    />
  )
}

type ToastTitleProps = WithStringClassName<ToastPrimitive.Title.Props>

export function ToastTitle(props: ToastTitleProps) {
  const { className, ...rest } = props

  return (
    <ToastPrimitive.Title
      data-slot='toast-title'
      className={cn('text-sm font-semibold tracking-control wrap-anywhere', className)}
      {...rest}
    />
  )
}

type ToastDescriptionProps = WithStringClassName<ToastPrimitive.Description.Props>

export function ToastDescription(props: ToastDescriptionProps) {
  const { className, ...rest } = props

  return (
    <ToastPrimitive.Description
      data-slot='toast-description'
      className={cn('text-caption/5 wrap-anywhere text-copy', className)}
      {...rest}
    />
  )
}

type ToastActionProps = WithStringClassName<ToastPrimitive.Action.Props>

export function ToastAction(props: ToastActionProps) {
  const { className, render, ...rest } = props

  return (
    <ToastPrimitive.Action
      data-slot='toast-action'
      render={render ?? <Button variant='outline' size='sm' />}
      className={cn('shrink-0', className)}
      {...rest}
    />
  )
}

type ToastCloseProps = WithStringClassName<ToastPrimitive.Close.Props>

export function ToastClose(props: ToastCloseProps) {
  const { className, children, render, 'aria-label': ariaLabel, ...rest } = props
  const label = useUITranslation('close', ariaLabel, !rest['aria-labelledby'])

  return (
    <ToastPrimitive.Close
      data-slot='toast-close'
      aria-label={label}
      render={render ?? <Button variant='ghost' size='icon-sm' />}
      className={cn(
        'relative shrink-0 text-muted-foreground after:absolute after:-inset-2 hover:text-foreground',
        className,
      )}
      {...rest}
    >
      {children ?? <XIcon aria-hidden='true' />}
    </ToastPrimitive.Close>
  )
}

type ToastIconProps = {
  type: string | undefined
}

function ToastIcon(props: ToastIconProps) {
  const { type } = props

  let icon: React.ReactNode = null

  if (type === 'success') {
    icon = <CircleCheckIcon className='text-positive' aria-hidden='true' />
  }

  if (type === 'info') {
    icon = <InfoIcon className='text-signal-ink' aria-hidden='true' />
  }

  if (type === 'warning') {
    icon = <TriangleAlertIcon className='text-warning' aria-hidden='true' />
  }

  if (type === 'error') {
    icon = <OctagonXIcon className='text-destructive' aria-hidden='true' />
  }

  if (type === 'loading') {
    icon = <Spinner aria-hidden='true' />
  }

  if (!icon) {
    return null
  }

  return (
    <span data-slot='toast-icon' className="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4">
      {icon}
    </span>
  )
}

function ToastList(props: { timeout?: number }) {
  const { toasts, close } = ToastPrimitive.useToastManager()

  // Base UI hides overflow temporarily. Retire it so old notices cannot reappear.
  useEffect(() => {
    for (const item of toasts) {
      if (item.limited && item.transitionStatus !== 'ending') close(item.id)
    }
  }, [toasts, close])

  return toasts.map((toastItem) => {
    const compact =
      toastItem.type === 'success' &&
      !toastItem.description &&
      !toastItem.actionProps &&
      (toastItem.timeout ?? props.timeout) !== 0
    return (
      <Toast
        className={cn(
          compact &&
            'border-transparent bg-foreground text-background **:data-[slot=toast-title]:font-medium **:data-[slot=toast-icon]:[&_svg]:text-current',
        )}
        key={toastItem.id}
        toast={toastItem}
        swipeDirection={['left', 'right']}
      >
        <ToastContent>
          <ToastIcon type={toastItem.type} />
          <div className='flex min-w-0 flex-1 flex-col gap-1'>
            <ToastTitle />
            <ToastDescription />
          </div>
          <ToastAction />
          {!compact && <ToastClose />}
        </ToastContent>
      </Toast>
    )
  })
}

type ToasterProps = ToastPrimitive.Provider.Props

export function Toaster(props: ToasterProps) {
  const { children, toastManager = toast, ...rest } = props
  const label = useUITranslation('notifications')

  return (
    <ToastProvider toastManager={toastManager} {...rest}>
      {children}
      <ToastPortal>
        <ToastViewport aria-label={label}>
          <ToastList timeout={rest.timeout} />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  )
}

export const createToastManager = ToastPrimitive.createToastManager
export const useToastManager = ToastPrimitive.useToastManager
