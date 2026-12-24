import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@detent/ui/components/sidebar'
import { Skeleton } from '@detent/ui/components/skeleton'
import { css } from '@detent/ui/css'
import { LayoutDashboardIcon, MessagesSquareIcon, SettingsIcon, UsersIcon } from 'lucide-react'
import { useState } from 'react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  title: 'Navigation/Sidebar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Choose one section at a time. Collapse the desktop navigation or open it as a sheet on narrow screens.',
      },
      story: { inline: false, height: '540px' },
    },
  },
})

const sections = [
  { label: 'Overview', icon: LayoutDashboardIcon },
  { label: 'Users', icon: UsersIcon },
  { label: 'Comments', icon: MessagesSquareIcon, count: 12 },
  { label: 'Settings', icon: SettingsIcon },
]

function Workspace(props: { loading?: boolean }) {
  const { setOpenMobile } = useSidebar()
  const [selected, setSelected] = useState('Overview')

  return (
    <>
      <Sidebar>
        <SidebarHeader
          className={css({
            gap: '3',
            alignItems: 'center',
            flexDirection: 'row',
            flexShrink: '0',
            height: '20',
            paddingInline: '5',
            ':where([data-slot=sidebar])[data-collapsed] &': { justifyContent: 'center' },
          })}
        >
          <img src='./index-mark.svg' width={24} height={24} alt='' />
          <span
            className={css({
              fontSize: 'lg',
              fontWeight: '[580]',
              letterSpacing: 'tight',
              lineHeight: 'lg',
              ':where([data-slot=sidebar])[data-collapsed] &': { srOnly: true },
            })}
          >
            Detent
          </span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup className={css({ paddingInline: '3' })}>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>
              {sections.map(({ icon: Icon, label, count }) => (
                <SidebarMenuItem key={label}>
                  {props.loading ? (
                    <Skeleton className={css({ width: 'full', height: '10' })} />
                  ) : (
                    <SidebarMenuButton
                      isActive={selected === label}
                      tooltip={label}
                      onClick={() => {
                        setSelected(label)
                        setOpenMobile(false)
                      }}
                    >
                      <Icon aria-hidden='true' />
                      <span>{label}</span>
                      {count && <SidebarMenuBadge>{count}</SidebarMenuBadge>}
                    </SidebarMenuButton>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter
          className={css({
            borderTopWidth: '1px',
            marginInline: '4',
            paddingInline: '0',
            paddingBlock: '4',
            color: 'muted-foreground',
            fontSize: 'sm',
            lineHeight: 'sm',
            ':where([data-slot=sidebar])[data-collapsed] &': { display: 'none' },
          })}
        >
          Design workspace
        </SidebarFooter>
      </Sidebar>
      <main className={css({ flex: '1', minWidth: '0' })}>
        <header
          className={css({
            display: 'flex',
            gap: '3',
            alignItems: 'center',
            borderBottomWidth: '1px',
            height: '20',
            paddingInline: '5',
          })}
        >
          <SidebarTrigger />
          <h1 className={css({ fontSize: 'xl', fontWeight: 'heading', letterSpacing: 'tight', lineHeight: 'xl' })}>
            {selected}
          </h1>
        </header>
        <p className={css({ padding: '8', color: 'muted-foreground', fontSize: 'sm', lineHeight: 'sm' })}>
          {props.loading ? 'Loading navigation…' : `Viewing ${selected.toLowerCase()}`}
        </p>
      </main>
    </>
  )
}

export const Expanded = meta.story({
  render: () => (
    <SidebarProvider>
      <Workspace />
    </SidebarProvider>
  ),
})
export const CollapsedIcons = meta.story({
  render: () => (
    <SidebarProvider defaultOpen={false}>
      <Workspace />
    </SidebarProvider>
  ),
})
export const Loading = meta.story({
  render: () => (
    <SidebarProvider>
      <Workspace loading />
    </SidebarProvider>
  ),
})
