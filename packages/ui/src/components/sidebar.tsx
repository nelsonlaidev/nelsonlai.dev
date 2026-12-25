import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { css, cx } from '@detent/ui/css'
import { sidebar } from '@detent/ui/recipes'
import { PanelLeftIcon } from 'lucide-react'
import { createContext, use, useMemo, useState } from 'react'

import { useIsMobile } from '../hooks/use-mobile'
import { Button } from './button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from './sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'
import { useUITranslation } from './ui-provider'

const sidebarStyles = sidebar()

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
      <div data-slot='sidebar-wrapper' className={cx(sidebarStyles.wrapper, className)} {...rest}>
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
        <SheetContent
          side='left'
          className={css({ gap: '0', width: '[min(88vw, 19rem)]', padding: '0', backgroundColor: 'sidebar' })}
        >
          <SheetHeader className={css({ srOnly: true })}>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{description}</SheetDescription>
          </SheetHeader>
          <div
            data-slot='sidebar'
            className={cx(
              css({ _lowSpecificity: { display: 'flex', flex: '1', flexDirection: 'column', minHeight: '0' } }),
              className,
            )}
            {...rest}
          >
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
      className={cx(sidebarStyles.root, className)}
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
    <div data-slot='sidebar-header' data-sidebar='header' className={cx(sidebarStyles.header, className)} {...rest} />
  )
}

type SidebarFooterProps = React.ComponentProps<'div'>

export function SidebarFooter(props: SidebarFooterProps) {
  const { className, ...rest } = props

  return (
    <div data-slot='sidebar-footer' data-sidebar='footer' className={cx(sidebarStyles.footer, className)} {...rest} />
  )
}

type SidebarContentProps = React.ComponentProps<'div'>

export function SidebarContent(props: SidebarContentProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='sidebar-content'
      data-sidebar='content'
      className={cx(sidebarStyles.content, className)}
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
      className={cx(
        css({
          _lowSpecificity: {
            display: 'flex',
            position: 'relative',
            flexDirection: 'column',
            minWidth: '0',
            width: 'full',
            padding: '2',
          },
        }),
        className,
      )}
      {...rest}
    />
  )
}

export function SidebarGroupLabel(props: React.ComponentProps<'div'>) {
  const { className, ...rest } = props
  return (
    <div
      className={cx(
        css({
          _lowSpecificity: {
            marginBottom: '1.5',
            paddingInline: '3',
            color: 'muted-foreground',
            fontSize: 'xs',
            fontWeight: 'medium',
            lineHeight: 'xs',
          },
          ':where([data-slot=sidebar])[data-collapsed] &': { srOnly: true },
        }),
        className,
      )}
      {...rest}
    />
  )
}

type SidebarMenuProps = React.ComponentProps<'ul'>

export function SidebarMenu(props: SidebarMenuProps) {
  const { className, ...rest } = props

  return <ul data-slot='sidebar-menu' data-sidebar='menu' className={cx(sidebarStyles.menu, className)} {...rest} />
}

type SidebarMenuItemProps = React.ComponentProps<'li'>

export function SidebarMenuItem(props: SidebarMenuItemProps) {
  const { className, ...rest } = props

  return (
    <li
      data-slot='sidebar-menu-item'
      data-sidebar='menu-item'
      className={cx(css({ _lowSpecificity: { position: 'relative' } }), className)}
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
        className: cx(sidebarStyles.menuButton, className),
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
      className={cx(
        css({
          _lowSpecificity: {
            flexShrink: '0',
            marginLeft: 'auto',
            color: 'muted-foreground',
            fontFamily: 'mono',
            fontSize: 'xs',
            fontVariantNumeric: 'tabular-nums',
            lineHeight: 'xs',
          },
        }),
        className,
      )}
      {...rest}
    />
  )
}
