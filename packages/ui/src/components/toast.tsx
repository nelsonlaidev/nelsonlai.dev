import type { WithStringClassName } from '../types'

import { Toast as ToastPrimitive } from '@base-ui/react/toast'
import { css, cx } from '@detent/ui/css'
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
  return <ToastPrimitive.Provider {...props} />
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
      className={cx(
        css({
          zIndex: 'var(--ui-toast-layer)',
          pointerEvents: 'none',
          _lowSpecificity: {
            insetInline: '4',
            position: 'fixed',
            bottom: '[calc(1.5rem + env(safe-area-inset-bottom))]',
            maxWidth: 'sm',
            width: 'auto',
            marginInline: 'auto',
            outlineStyle: 'none',
          },
        }),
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
      className={cx(
        css({
          zIndex: '[calc(1000 - var(--toast-index))]',
          position: 'absolute',
          bottom: '0',
          left: '[50%]',
          transform:
            'translateX(var(--toast-swipe-movement-x)) translateY(calc(var(--toast-swipe-movement-y) - (var(--toast-index) * var(--peek)) - (var(--shrink) * var(--height)))) scale(var(--scale))',
          transformOrigin: 'bottom',
          translate: '[-50% 0]',
          borderRadius: '[11px]',
          borderWidth: '1px',
          maxWidth: 'full',
          width: 'max',
          height: 'var(--height)',
          boxShadow: 'float',
          userSelect: 'none',
          transition: '[transform 330ms cubic-bezier(0.22, 1, 0.36,1), opacity 330ms, height 150ms]',
          pointerEvents: 'auto',
          willChange: 'transform',
          '--gap': '0.75rem',
          '--height': 'var(--toast-frontmost-height, var(--toast-height))',
          '--offset-y':
            'calc(var(--toast-offset-y) * -1 + calc(var(--toast-index) * var(--gap) * -1) + var(--toast-swipe-movement-y))',
          '--peek': '0.75rem',
          '--scale': 'calc(max(0, 1 - (var(--toast-index) * 0.1)))',
          '--shrink': 'calc(1 - var(--scale))',
          _lowSpecificity: { color: 'popover-foreground', backgroundColor: 'popover' },
          _after: {
            position: 'absolute',
            left: '0',
            top: '[100%]',
            width: 'full',
            height: '[calc(var(--gap) + 1px)]',
            content: '""',
          },
          '&[data-expanded]': {
            transform: 'translateX(var(--toast-swipe-movement-x)) translateY(var(--offset-y))',
            height: 'var(--toast-height)',
          },
          '&[data-limited]': { opacity: 0 },
          _startingStyle: { transform: 'translateY(150%)' },
          '&[data-ending-style]:not([data-limited]):not([data-swipe-direction])': { transform: 'translateY(150%)' },
          '&[data-ending-style][data-swipe-direction=down]': {
            transform: 'translateY(calc(var(--toast-swipe-movement-y) + 150%))',
          },
          '&[data-ending-style][data-swipe-direction=left]': {
            transform: 'translateX(calc(var(--toast-swipe-movement-x) - 150%)) translateY(var(--offset-y))',
          },
          '&[data-ending-style][data-swipe-direction=right]': {
            transform: 'translateX(calc(var(--toast-swipe-movement-x) + 150%)) translateY(var(--offset-y))',
          },
          '&[data-ending-style][data-swipe-direction=up]': {
            transform: 'translateY(calc(var(--toast-swipe-movement-y) - 150%))',
          },
          '&[data-expanded][data-ending-style][data-swipe-direction=down]': {
            transform: 'translateY(calc(var(--toast-swipe-movement-y) + 150%))',
          },
          '&[data-expanded][data-ending-style][data-swipe-direction=left]': {
            transform: 'translateX(calc(var(--toast-swipe-movement-x) - 150%)) translateY(var(--offset-y))',
          },
          '&[data-expanded][data-ending-style][data-swipe-direction=right]': {
            transform: 'translateX(calc(var(--toast-swipe-movement-x) + 150%)) translateY(var(--offset-y))',
          },
          '&[data-expanded][data-ending-style][data-swipe-direction=up]': {
            transform: 'translateY(calc(var(--toast-swipe-movement-y) - 150%))',
          },
        }),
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
      className={cx(
        css({
          transitionDuration: '[250ms]',
          transitionProperty: 'opacity',
          transitionTimingFunction: '[cubic-bezier(0.22, 1, 0.36,1)]',
          _lowSpecificity: {
            display: 'flex',
            gap: '2.5',
            alignItems: 'center',
            height: 'full',
            padding: '3',
            overflow: 'hidden',
            sm: { gap: '3', paddingInline: '4' },
          },
          '&[data-behind]': { opacity: 0 },
          '&[data-expanded]': { opacity: 1 },
        }),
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
      className={cx(
        css({
          _lowSpecificity: {
            fontSize: 'sm',
            fontWeight: 'semibold',
            letterSpacing: 'control',
            lineHeight: 'sm',
            overflowWrap: 'anywhere',
          },
        }),
        className,
      )}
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
      className={cx(
        css({
          _lowSpecificity: { color: 'copy', fontSize: 'caption', lineHeight: '[1.25rem]', overflowWrap: 'anywhere' },
        }),
        className,
      )}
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
      className={cx(css({ _lowSpecificity: { flexShrink: '0' } }), className)}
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
      className={cx(
        css({
          _lowSpecificity: {
            position: 'relative',
            flexShrink: '0',
            color: 'muted-foreground',
          },
          _after: { inset: '-2', position: 'absolute', content: '""' },
          _hover: { color: 'foreground' },
        }),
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
    icon = <CircleCheckIcon className={css({ color: 'positive' })} aria-hidden='true' />
  }

  if (type === 'info') {
    icon = <InfoIcon className={css({ color: 'signal-ink' })} aria-hidden='true' />
  }

  if (type === 'warning') {
    icon = <TriangleAlertIcon className={css({ color: 'warning' })} aria-hidden='true' />
  }

  if (type === 'error') {
    icon = <OctagonXIcon className={css({ color: 'destructive' })} aria-hidden='true' />
  }

  if (type === 'loading') {
    icon = <Spinner aria-hidden='true' />
  }

  if (!icon) {
    return null
  }

  return (
    <span
      data-slot='toast-icon'
      className={css({
        flexShrink: '0',
        '& svg': { pointerEvents: 'none' },
        '& :where(svg)': { boxSize: '4' },
      })}
    >
      {icon}
    </span>
  )
}

function ToastList() {
  const { toasts, close } = ToastPrimitive.useToastManager()

  // Base UI hides overflow temporarily. Retire it so old notices cannot reappear.
  useEffect(() => {
    for (const item of toasts) {
      if (item.limited && item.transitionStatus !== 'ending') close(item.id)
    }
  }, [toasts, close])

  return toasts.map((toastItem) => {
    const compact =
      toastItem.type === 'success' && !toastItem.description && !toastItem.actionProps && toastItem.timeout !== 0
    return (
      <Toast
        className={
          compact
            ? css({
                borderColor: 'transparent',
                color: 'background',
                backgroundColor: 'foreground',
                '& [data-slot=toast-title]': { fontWeight: 'medium' },
                '& [data-slot=toast-icon] svg': { color: 'currentColor' },
              })
            : undefined
        }
        key={toastItem.id}
        toast={toastItem}
        swipeDirection={['left', 'right']}
      >
        <ToastContent>
          <ToastIcon type={toastItem.type} />
          <div className={css({ display: 'flex', flex: '1', gap: '1', flexDirection: 'column', minWidth: '0' })}>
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

  return (
    <ToastProvider toastManager={toastManager} {...rest}>
      {children}
      <ToastPortal>
        <ToastViewport>
          <ToastList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  )
}

export const createToastManager = ToastPrimitive.createToastManager
export const useToastManager = ToastPrimitive.useToastManager
