import type { WithStringClassName } from '../types'

import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer'
import { cn } from '@nelsonlaidev/ui/cn'
import { createContext, use, useMemo } from 'react'

type DrawerContextProps = {
  hasSnapPoints: boolean
  modal: DrawerPrimitive.Root.Props['modal']
  showSwipeHandle: boolean
  swipeDirection: NonNullable<DrawerPrimitive.Root.Props['swipeDirection']>
}

const DrawerContext = createContext<DrawerContextProps | null>(null)
DrawerContext.displayName = 'DrawerContext'

function useDrawer() {
  const context = use(DrawerContext)

  if (!context) {
    throw new Error('useDrawer must be used within a <Drawer />')
  }

  return context
}

type DrawerProps = {
  showSwipeHandle?: boolean
} & DrawerPrimitive.Root.Props

export function Drawer(props: DrawerProps) {
  const { modal = true, showSwipeHandle = false, snapPoints, swipeDirection = 'down', ...rest } = props

  const hasSnapPoints = Boolean(snapPoints?.length)
  const contextValue = useMemo(
    () => ({ hasSnapPoints, modal, showSwipeHandle, swipeDirection }),
    [hasSnapPoints, modal, showSwipeHandle, swipeDirection],
  )

  return (
    <DrawerContext value={contextValue}>
      <DrawerPrimitive.Root
        data-slot='drawer'
        modal={modal}
        snapPoints={snapPoints}
        swipeDirection={swipeDirection}
        {...rest}
      />
    </DrawerContext>
  )
}

type DrawerTriggerProps = DrawerPrimitive.Trigger.Props

export function DrawerTrigger(props: DrawerTriggerProps) {
  return <DrawerPrimitive.Trigger data-slot='drawer-trigger' {...props} />
}

type DrawerPortalProps = DrawerPrimitive.Portal.Props

export function DrawerPortal(props: DrawerPortalProps) {
  return <DrawerPrimitive.Portal data-slot='drawer-portal' {...props} />
}

type DrawerCloseProps = DrawerPrimitive.Close.Props

export function DrawerClose(props: DrawerCloseProps) {
  return <DrawerPrimitive.Close data-slot='drawer-close' {...props} />
}

type DrawerOverlayProps = WithStringClassName<DrawerPrimitive.Backdrop.Props>

export function DrawerOverlay(props: DrawerOverlayProps) {
  const { className, ...rest } = props

  return (
    <DrawerPrimitive.Backdrop
      data-slot='drawer-overlay'
      className={cn(
        'fixed inset-0 z-50 min-h-dvh bg-backdrop/35 opacity-[max(var(--drawer-overlay-min-opacity,0),calc(1-var(--drawer-swipe-progress)))] transition-opacity duration-(--sheet) ease-[cubic-bezier(0.32,0.72,0,1)] select-none dark:bg-backdrop/65',
        'data-ending-style:pointer-events-none data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*var(--sheet))]',
        'data-snap-points:[--drawer-overlay-min-opacity:0.5]',
        'data-starting-style:opacity-0',
        'data-swiping:duration-0',
        'supports-backdrop-filter:backdrop-blur-xs',
        'supports-[-webkit-touch-callout:none]:absolute',
        className,
      )}
      {...rest}
    />
  )
}

type DrawerSwipeHandleProps = React.ComponentProps<'div'>

export function DrawerSwipeHandle(props: DrawerSwipeHandleProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='drawer-swipe-handle'
      aria-hidden='true'
      className={cn(
        'relative z-10 flex shrink-0 cursor-grab transition-opacity duration-200',
        'group-data-nested-drawer-open/drawer-popup:opacity-0',
        'group-data-nested-drawer-swiping/drawer-popup:opacity-100',
        'group-data-[swipe-axis=x]/drawer-popup:h-full group-data-[swipe-axis=x]/drawer-popup:w-3 group-data-[swipe-axis=x]/drawer-popup:items-center',
        'group-data-[swipe-axis=y]/drawer-popup:h-3 group-data-[swipe-axis=y]/drawer-popup:w-full group-data-[swipe-axis=y]/drawer-popup:justify-center',
        'group-data-[swipe-direction=down]/drawer-popup:items-end',
        'group-data-[swipe-direction=left]/drawer-popup:order-last group-data-[swipe-direction=left]/drawer-popup:justify-start',
        'group-data-[swipe-direction=right]/drawer-popup:justify-end',
        'group-data-[swipe-direction=up]/drawer-popup:order-last group-data-[swipe-direction=up]/drawer-popup:items-start',
        'after:block after:shrink-0 after:rounded-full after:bg-muted-foreground/50',
        'group-data-[swipe-axis=x]/drawer-popup:after:h-25 group-data-[swipe-axis=x]/drawer-popup:after:w-1.5',
        'group-data-[swipe-axis=y]/drawer-popup:after:h-1.5 group-data-[swipe-axis=y]/drawer-popup:after:w-25',
        'active:cursor-grabbing',
        className,
      )}
      {...rest}
    />
  )
}

type DrawerContentProps = WithStringClassName<DrawerPrimitive.Popup.Props>

export function DrawerContent(props: DrawerContentProps) {
  const { className, children, ...rest } = props

  const { hasSnapPoints, modal, showSwipeHandle, swipeDirection } = useDrawer()
  const swipeAxis = swipeDirection === 'down' || swipeDirection === 'up' ? 'y' : 'x'

  return (
    <DrawerPortal data-slot='drawer-portal'>
      {modal === true && <DrawerOverlay data-snap-points={hasSnapPoints ? '' : undefined} />}
      <DrawerPrimitive.Viewport
        data-slot='drawer-viewport'
        data-modal={modal}
        className='pointer-events-none fixed inset-0 z-50 select-none data-[modal=true]:pointer-events-auto'
      >
        <DrawerPrimitive.Popup
          data-slot='drawer-popup'
          data-swipe-axis={swipeAxis}
          data-snap-points={hasSnapPoints ? '' : undefined}
          className={cn(
            // Base
            'group/drawer-popup pointer-events-auto fixed z-50 m-(--drawer-inset,0px) flex h-(--drawer-content-height) max-h-(--drawer-content-max-height,none) min-h-0 w-(--drawer-content-width,auto) transform-[translate3d(var(--translate-x,0px),var(--translate-y,0px),0)_scale(var(--stack-scale))] flex-col bg-popover text-sm text-popover-foreground transition-[transform,height,opacity,filter] duration-(--sheet) ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform outline-none select-none data-[swipe-direction=down]:rounded-t-xl data-[swipe-direction=left]:rounded-r-xl data-[swipe-direction=right]:rounded-l-xl data-[swipe-direction=up]:rounded-b-xl',
            'data-[swipe-direction=down]:border-t data-[swipe-direction=left]:border-r',
            'data-[swipe-direction=right]:border-l data-[swipe-direction=up]:border-b',
            '[interpolate-size:allow-keywords]',
            '[--drawer-inset:--spacing(2)]',
            // Keep the surface opaque. Only its shadow tracks the dismiss gesture and fades on exit.
            'before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:opacity-[calc(1-var(--drawer-swipe-progress,0))] before:shadow-modal before:transition-opacity before:duration-(--sheet) before:ease-detent',
            'data-ending-style:before:opacity-0 data-ending-style:before:duration-[calc(var(--drawer-swipe-strength,1)*var(--sheet))] data-starting-style:before:opacity-0 data-swiping:before:duration-0',
            // Nested
            'data-nested-drawer-open:overflow-hidden data-nested-drawer-open:brightness-95',
            // Bleed
            'after:pointer-events-none after:absolute after:bg-(--drawer-bleed-background,var(--popover))',
            'data-[swipe-axis=x]:after:inset-y-0 data-[swipe-axis=x]:after:w-(--bleed)',
            'data-[swipe-axis=y]:after:inset-x-0 data-[swipe-axis=y]:after:h-(--bleed)',
            'data-[swipe-direction=down]:after:top-full',
            'data-[swipe-direction=left]:after:right-full',
            'data-[swipe-direction=right]:after:left-full',
            'data-[swipe-direction=up]:after:bottom-full',
            // Sizing
            '[--drawer-content-height:var(--drawer-height,auto)]',
            'data-[swipe-axis=x]:[--drawer-content-width:75%]',
            'data-[swipe-axis=y]:[--drawer-content-max-height:calc(100dvh-6rem)]',
            'data-[swipe-axis=y]:data-snap-points:[--drawer-content-height:100dvh]',
            'sm:data-[swipe-axis=x]:[--drawer-content-width:24rem]',
            // Stack
            '[--bleed:3rem]',
            '[--peek:1rem]',
            '[--stack-height:var(--drawer-frontmost-height,var(--drawer-height,0px))]',
            '[--stack-peek-offset:max(0px,calc((var(--nested-drawers)-var(--stack-progress))*var(--peek)))]',
            '[--stack-progress:clamp(0,var(--drawer-swipe-progress),1)]',
            '[--stack-scale-base:max(0,calc(1-(var(--nested-drawers)*var(--stack-step))))]',
            '[--stack-scale:clamp(0,calc(var(--stack-scale-base)+(var(--stack-step)*var(--stack-progress))),1)]',
            '[--stack-shrink:calc(1-var(--stack-scale))]',
            '[--stack-step:0.05]',
            // Transitions
            'data-ending-style:transform-(--closed-transform) data-ending-style:opacity-[0.9999] data-ending-style:duration-[calc(var(--drawer-swipe-strength)*var(--sheet))]',
            'data-nested-drawer-swiping:duration-0',
            'data-ending-style:data-nested-drawer-swiping:duration-[calc(var(--drawer-swipe-strength)*var(--sheet))]',
            'data-starting-style:transform-(--closed-transform)',
            'data-swiping:duration-0',
            'data-ending-style:data-swiping:duration-[calc(var(--drawer-swipe-strength)*var(--sheet))]',
            // Axis: y
            'data-[swipe-axis=y]:inset-x-0 data-[swipe-axis=y]:data-nested-drawer-open:h-(--stack-height)',
            // Axis: x
            'data-[swipe-axis=x]:inset-y-0 data-[swipe-axis=x]:flex-row',
            // Direction: down
            'data-[swipe-direction=down]:bottom-0 data-[swipe-direction=down]:origin-bottom data-[swipe-direction=down]:[--closed-transform:translate3d(0,calc(100%+var(--drawer-inset,0px)+2px),0)] data-[swipe-direction=down]:[--translate-y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)-var(--stack-peek-offset)-(var(--stack-shrink)*var(--stack-height)))]',
            // Direction: up
            'data-[swipe-direction=up]:top-0 data-[swipe-direction=up]:origin-top data-[swipe-direction=up]:[--closed-transform:translate3d(0,calc(-100%-var(--drawer-inset,0px)-2px),0)] data-[swipe-direction=up]:[--translate-y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)+var(--stack-peek-offset)+(var(--stack-shrink)*var(--stack-height)))]',
            // Direction: left
            'data-[swipe-direction=left]:left-0 data-[swipe-direction=left]:origin-left data-[swipe-direction=left]:[--closed-transform:translate3d(calc(-100%-var(--drawer-inset,0px)-2px),0,0)] data-[swipe-direction=left]:[--translate-x:calc(var(--drawer-swipe-movement-x)+var(--stack-peek-offset)+(var(--stack-shrink)*100%))]',
            // Direction: right
            'data-[swipe-direction=right]:right-0 data-[swipe-direction=right]:origin-right data-[swipe-direction=right]:[--closed-transform:translate3d(calc(100%+var(--drawer-inset,0px)+2px),0,0)] data-[swipe-direction=right]:[--translate-x:calc(var(--drawer-swipe-movement-x)-var(--stack-peek-offset)-(var(--stack-shrink)*100%))]',
            className,
          )}
          {...rest}
        >
          {showSwipeHandle && <DrawerSwipeHandle />}
          <DrawerPrimitive.Content
            data-slot='drawer-content'
            className={cn(
              'flex min-h-0 flex-1 flex-col overflow-hidden overscroll-contain rounded-[inherit] transition-opacity duration-(--popup) ease-[cubic-bezier(0.45,1.005,0,1.005)] select-text',
              'group-data-nested-drawer-open/drawer-popup:opacity-0',
              'group-data-nested-drawer-swiping/drawer-popup:opacity-100',
              'group-data-swiping/drawer-popup:select-none',
            )}
          >
            {children}
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  )
}

type DrawerHeaderProps = React.ComponentProps<'div'>

export function DrawerHeader(props: DrawerHeaderProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='drawer-header'
      className={cn(
        'flex shrink-0 flex-col gap-0.5 p-4 pb-0 group-data-[swipe-axis=y]/drawer-popup:text-center md:gap-1.5 md:text-left',
        className,
      )}
      {...rest}
    />
  )
}

type DrawerFooterProps = React.ComponentProps<'div'>

export function DrawerFooter(props: DrawerFooterProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='drawer-footer'
      className={cn('mt-auto flex shrink-0 flex-col gap-2 p-4 pt-0', className)}
      {...rest}
    />
  )
}

type DrawerTitleProps = WithStringClassName<DrawerPrimitive.Title.Props>

export function DrawerTitle(props: DrawerTitleProps) {
  const { className, ...rest } = props

  return (
    <DrawerPrimitive.Title
      data-slot='drawer-title'
      className={cn('font-sans text-lg font-semibold tracking-tight text-balance text-foreground', className)}
      {...rest}
    />
  )
}

type DrawerDescriptionProps = WithStringClassName<DrawerPrimitive.Description.Props>

export function DrawerDescription(props: DrawerDescriptionProps) {
  const { className, ...rest } = props

  return (
    <DrawerPrimitive.Description
      data-slot='drawer-description'
      className={cn('text-sm text-balance text-muted-foreground', className)}
      {...rest}
    />
  )
}
