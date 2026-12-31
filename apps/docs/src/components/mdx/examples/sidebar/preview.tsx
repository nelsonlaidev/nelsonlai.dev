import { Label } from '@nelsonlaidev/ui/components/label'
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
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { LayoutDashboardIcon, MessagesSquareIcon, SettingsIcon, UsersIcon } from 'lucide-react'
import { useId, useState } from 'react'

const sections = [
  { label: 'Overview', icon: LayoutDashboardIcon },
  { label: 'Users', icon: UsersIcon },
  { label: 'Comments', icon: MessagesSquareIcon, count: 12 },
  { label: 'Settings', icon: SettingsIcon },
]

function Workspace() {
  const id = useId()
  const { setOpenMobile } = useSidebar()
  const [selected, setSelected] = useState('Overview')
  const [loading, setLoading] = useState(false)

  return (
    <>
      <Sidebar className='static h-auto'>
        <SidebarHeader className='px-5 py-4 font-heading group-data-collapsed/sidebar:sr-only'>Studio</SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu aria-busy={loading}>
              {sections.map(({ icon: Icon, label, count }) => (
                <SidebarMenuItem key={label}>
                  {loading ? (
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
        <SidebarFooter className='border-t px-5 py-3 text-xs text-muted-foreground group-data-collapsed/sidebar:hidden'>
          Design team
        </SidebarFooter>
      </Sidebar>
      <div className='min-w-0 flex-1'>
        <div className='flex flex-wrap items-center gap-2 border-b p-2'>
          <SidebarTrigger />
          <span className='truncate font-heading'>{selected}</span>
        </div>
        <div className='flex flex-wrap items-center gap-3 p-4'>
          <Switch id={id} checked={loading} onCheckedChange={setLoading} />
          <Label htmlFor={id}>Loading</Label>
        </div>
      </div>
    </>
  )
}

export default function SidebarPreview() {
  return (
    <SidebarProvider className='min-h-0 max-w-xl overflow-hidden rounded-lg border bg-panel [--sidebar-width:12rem] max-md:*:data-[slot=sidebar]:hidden md:min-h-88'>
      <Workspace />
    </SidebarProvider>
  )
}
