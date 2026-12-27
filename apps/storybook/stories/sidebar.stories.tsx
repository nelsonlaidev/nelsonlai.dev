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
} from '@nelsonlaidev/ui/components/sidebar'
import { Skeleton } from '@nelsonlaidev/ui/components/skeleton'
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
        <SidebarHeader className='h-20 shrink-0 flex-row items-center gap-3 px-5 group-data-collapsed/sidebar:justify-center'>
          <img src='./index-mark.svg' width={24} height={24} alt='' />
          <span className='text-lg font-[580] tracking-tight group-data-collapsed/sidebar:sr-only'>Detent</span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup className='px-3'>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>
              {sections.map(({ icon: Icon, label, count }) => (
                <SidebarMenuItem key={label}>
                  {props.loading ? (
                    <Skeleton className='h-10 w-full' />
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
        <SidebarFooter className='mx-4 border-t px-0 py-4 text-sm text-muted-foreground group-data-collapsed/sidebar:hidden'>
          Design workspace
        </SidebarFooter>
      </Sidebar>
      <main className='min-w-0 flex-1'>
        <header className='flex h-20 items-center gap-3 border-b px-5'>
          <SidebarTrigger />
          <h1 className='text-xl font-heading tracking-tight'>{selected}</h1>
        </header>
        <p className='p-8 text-sm text-muted-foreground'>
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
