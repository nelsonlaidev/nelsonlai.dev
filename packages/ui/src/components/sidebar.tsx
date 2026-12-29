import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { cn } from '@nelsonlaidev/ui/cn'
import { PanelLeftIcon } from 'lucide-react'
import { createContext, use, useMemo, useState } from 'react'

import { useIsMobile } from '../hooks/use-mobile'
import { Button } from './button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from './sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'
import { useUITranslation } from './ui-provider'

type SidebarContextProps = {
  state: 'expanded' | 'collapsed'
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = createContext<SidebarContextProps | null>(null)
SidebarContext.displayName = 'SidebarContext'

export function useSidebar() {
  const context = use(SidebarContext)
  if (!context) {
    throw new Error('useSidebar must be used within a <SidebarProvider />')
  }

  return context
}

type SidebarProviderProps = {
  mobileQuery?: string
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
} & React.ComponentProps<'div'>

export function SidebarProvider(props: SidebarProviderProps) {
  const {
    mobileQuery,
    defaultOpen = true,
    open: openProp,
    onOpenChange: setOpenProp,
    className,
    children,
    ...rest
  } = props

  const isMobile = useIsMobile(mobileQuery)
  const [openMobile, setOpenMobile] = useState(false)
  const [expanded, setExpanded] = useState(defaultOpen)
  if (!isMobile && openMobile) setOpenMobile(false)

  const open = openProp ?? expanded
  const context = useMemo<SidebarContextProps>(() => {
    function setOpen(next: boolean) {
      if (openProp === undefined) setExpanded(next)
      setOpenProp?.(next)
    }

    return {
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      state: open ? 'expanded' : 'collapsed',
      toggleSidebar() {
        if (isMobile) setOpenMobile((previous) => !previous)
        else setOpen(!open)
      },
    }
  }, [isMobile, open, openProp, openMobile, setOpenProp])

  return (
    <SidebarContext value={context}>
      <div
        data-slot='sidebar-wrapper'
        className={cn('flex min-h-svh w-full [--sidebar-width:16rem]', className)}
        {...rest}
      >
        {children}
      </div>
    </SidebarContext>
  )
}

type SidebarProps = { collapsible?: 'icon' | 'none' } & React.ComponentProps<'div'>

export function Sidebar(props: SidebarProps) {
  const { collapsible = 'icon', className, children, ...rest } = props
  const { isMobile, open, openMobile, setOpenMobile } = useSidebar()
  const mobileSheet = collapsible === 'icon' && isMobile
  const title = useUITranslation('sidebarTitle', undefined, mobileSheet)
  const description = useUITranslation('sidebarDescription', undefined, mobileSheet)

  if (mobileSheet) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent side='left' className='w-[min(88vw,19rem)]! gap-0 bg-sidebar p-0'>
          <SheetHeader className='sr-only'>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{description}</SheetDescription>
          </SheetHeader>
          <div data-slot='sidebar' className={cn('flex min-h-0 flex-1 flex-col', className)} {...rest}>
            {children}
          </div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div
      data-slot='sidebar'
      data-collapsed={collapsible === 'icon' && !open ? '' : undefined}
      className={cn(
        'group/sidebar sticky top-0 flex h-svh w-(--sidebar-width) shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground data-collapsed:w-16 motion-safe:transition-[width] motion-safe:duration-(--popup) motion-safe:ease-detent',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}

export function SidebarTrigger(props: React.ComponentProps<typeof Button>) {
  const { open, isMobile, openMobile, toggleSidebar } = useSidebar()
  const label = useUITranslation('toggleSidebar')
  const { onClick, ...rest } = props
  return (
    <Button
      type='button'
      variant='ghost'
      size='icon'
      aria-label={label}
      aria-expanded={isMobile ? openMobile : open}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) toggleSidebar()
      }}
      {...rest}
    >
      <PanelLeftIcon aria-hidden='true' />
    </Button>
  )
}

type SidebarHeaderProps = React.ComponentProps<'div'>

export function SidebarHeader(props: SidebarHeaderProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='sidebar-header'
      data-sidebar='header'
      className={cn('flex flex-col gap-2 p-2', className)}
      {...rest}
    />
  )
}

type SidebarFooterProps = React.ComponentProps<'div'>

export function SidebarFooter(props: SidebarFooterProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='sidebar-footer'
      data-sidebar='footer'
      className={cn('flex flex-col gap-2 p-2', className)}
      {...rest}
    />
  )
}

type SidebarContentProps = React.ComponentProps<'div'>

export function SidebarContent(props: SidebarContentProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='sidebar-content'
      data-sidebar='content'
      className={cn('flex min-h-0 flex-1 scrollbar-none flex-col gap-2 overflow-auto', className)}
      {...rest}
    />
  )
}

type SidebarGroupProps = React.ComponentProps<'div'>

export function SidebarGroup(props: SidebarGroupProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='sidebar-group'
      data-sidebar='group'
      className={cn('relative flex w-full min-w-0 flex-col p-2', className)}
      {...rest}
    />
  )
}

export function SidebarGroupLabel(props: React.ComponentProps<'div'>) {
  const { className, ...rest } = props
  return (
    <div
      className={cn(
        'mb-1.5 px-3 text-xs font-medium text-muted-foreground group-data-collapsed/sidebar:sr-only',
        className,
      )}
      {...rest}
    />
  )
}

type SidebarMenuProps = React.ComponentProps<'ul'>

export function SidebarMenu(props: SidebarMenuProps) {
  const { className, ...rest } = props

  return (
    <ul
      data-slot='sidebar-menu'
      data-sidebar='menu'
      className={cn('flex w-full min-w-0 flex-col gap-1', className)}
      {...rest}
    />
  )
}

type SidebarMenuItemProps = React.ComponentProps<'li'>

export function SidebarMenuItem(props: SidebarMenuItemProps) {
  const { className, ...rest } = props

  return (
    <li
      data-slot='sidebar-menu-item'
      data-sidebar='menu-item'
      className={cn('group/menu-item relative', className)}
      {...rest}
    />
  )
}

type SidebarMenuButtonProps = {
  isActive?: boolean
  tooltip?: string
} & useRender.ComponentProps<'button'> &
  React.ComponentProps<'button'>

export function SidebarMenuButton(props: SidebarMenuButtonProps) {
  const { render, isActive = false, tooltip, className, ...rest } = props
  const { isMobile, open } = useSidebar()
  const hint = tooltip && !isMobile && !open
  const button = useRender({
    defaultTagName: 'button',
    props: mergeProps<'button'>(
      {
        type: render ? undefined : 'button',
        'aria-current': isActive ? 'page' : undefined,
        className: cn(
          'detent-control relative flex h-10 w-full items-center gap-3 overflow-hidden rounded-control px-3 text-start text-sm font-medium tracking-[-.01em]',
          'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:-outline-offset-2 focus-visible:outline-sidebar-ring',
          'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
          'data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-active:after:ml-auto data-active:after:size-1.75 data-active:after:shrink-0 data-active:after:rounded-full data-active:after:bg-signal',
          'group-data-collapsed/sidebar:justify-center group-data-collapsed/sidebar:px-0 group-data-collapsed/sidebar:after:absolute group-data-collapsed/sidebar:after:top-1 group-data-collapsed/sidebar:after:right-1',
          '[&_svg]:size-4.5 [&_svg]:shrink-0 [&>span]:truncate group-data-collapsed/sidebar:[&>span]:sr-only',
          className,
        ),
      },
      rest,
    ),
    render: hint ? <TooltipTrigger render={render} /> : render,
    state: { slot: 'sidebar-menu-button', active: isActive },
  })
  if (!hint) return button
  return (
    <Tooltip>
      {button}
      <TooltipContent side='inline-end'>{tooltip}</TooltipContent>
    </Tooltip>
  )
}

export function SidebarMenuBadge(props: React.ComponentProps<'span'>) {
  const { className, ...rest } = props
  return (
    <span
      className={cn('ml-auto shrink-0 font-mono text-xs text-muted-foreground tabular-nums', className)}
      {...rest}
    />
  )
}
