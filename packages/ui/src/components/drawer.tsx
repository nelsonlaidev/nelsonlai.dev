import type { WithStringClassName } from '../types'

import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer'
import { cx } from '@detent/ui/css'
import { drawer } from '@detent/ui/recipes'
import { createContext, use, useMemo } from 'react'

const drawerStyles = drawer()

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
    <DrawerPrimitive.Backdrop data-slot='drawer-overlay' className={cx(drawerStyles.overlay, className)} {...rest} />
  )
}

type DrawerSwipeHandleProps = React.ComponentProps<'div'>

export function DrawerSwipeHandle(props: DrawerSwipeHandleProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='drawer-swipe-handle'
      aria-hidden='true'
      className={cx(drawerStyles.swipeHandle, className)}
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
      <DrawerPrimitive.Viewport data-slot='drawer-viewport' data-modal={modal} className={drawerStyles.viewport}>
        <DrawerPrimitive.Popup
          data-slot='drawer-popup'
          data-swipe-axis={swipeAxis}
          data-snap-points={hasSnapPoints ? '' : undefined}
          className={cx(drawerStyles.popup, className)}
          {...rest}
        >
          {showSwipeHandle && <DrawerSwipeHandle />}
          <DrawerPrimitive.Content data-slot='drawer-content' className={drawerStyles.content}>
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

  return <div data-slot='drawer-header' className={cx(drawerStyles.header, className)} {...rest} />
}

type DrawerFooterProps = React.ComponentProps<'div'>

export function DrawerFooter(props: DrawerFooterProps) {
  const { className, ...rest } = props

  return <div data-slot='drawer-footer' className={cx(drawerStyles.footer, className)} {...rest} />
}

type DrawerTitleProps = WithStringClassName<DrawerPrimitive.Title.Props>

export function DrawerTitle(props: DrawerTitleProps) {
  const { className, ...rest } = props

  return <DrawerPrimitive.Title data-slot='drawer-title' className={cx(drawerStyles.title, className)} {...rest} />
}

type DrawerDescriptionProps = WithStringClassName<DrawerPrimitive.Description.Props>

export function DrawerDescription(props: DrawerDescriptionProps) {
  const { className, ...rest } = props

  return (
    <DrawerPrimitive.Description
      data-slot='drawer-description'
      className={cx(drawerStyles.description, className)}
      {...rest}
    />
  )
}
