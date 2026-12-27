import type { VariantProps } from 'class-variance-authority'
import type { WithStringClassName } from '../types'

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { cn } from '@nelsonlaidev/ui/cn'
import { cva } from 'class-variance-authority'

type TabsProps = WithStringClassName<TabsPrimitive.Root.Props>

export function Tabs(props: TabsProps) {
  const { className, orientation = 'horizontal', ...rest } = props

  return (
    <TabsPrimitive.Root
      data-slot='tabs'
      data-orientation={orientation}
      orientation={orientation}
      className={cn('group/tabs flex gap-2 data-horizontal:flex-col', className)}
      {...rest}
    />
  )
}

const tabsListVariants = cva(
  [
    'group/tabs-list inline-flex w-fit max-w-full items-center justify-center rounded-lg p-0.75 text-muted-foreground',
    'group-data-horizontal/tabs:h-9 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col',
    'data-[variant=line]:rounded-none',
  ],
  {
    variants: {
      variant: {
        default: 'bg-muted',
        line: 'gap-1 bg-transparent',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

type TabsListProps = WithStringClassName<TabsPrimitive.List.Props> & VariantProps<typeof tabsListVariants>

export function TabsList(props: TabsListProps) {
  const { className, variant = 'default', ...rest } = props

  return (
    <TabsPrimitive.List
      data-slot='tabs-list'
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...rest}
    />
  )
}

type TabsTriggerProps = WithStringClassName<TabsPrimitive.Tab.Props>

export function TabsTrigger(props: TabsTriggerProps) {
  const { className, ...rest } = props

  return (
    <TabsPrimitive.Tab
      data-slot='tabs-trigger'
      className={cn(
        'relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-1 text-sm font-medium whitespace-nowrap transition-[background-color,border-color,box-shadow,color,opacity]',
        'group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start',
        'disabled:pointer-events-none disabled:opacity-50',
        'has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5',
        'aria-disabled:pointer-events-none aria-disabled:opacity-50',
        'text-muted-foreground hover:text-foreground',
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        'group-data-[variant=line]/tabs-list:bg-transparent',
        'group-data-[variant=line]/tabs-list:data-active:border-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent',
        'group-data-[variant=default]/tabs-list:data-active:shadow-key group-data-[variant=line]/tabs-list:data-active:shadow-none',
        'data-active:border-border data-active:bg-panel data-active:text-foreground',
        'after:absolute after:bg-signal after:opacity-0 after:transition-opacity',
        'group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:-bottom-1.25 group-data-horizontal/tabs:after:h-0.5',
        'group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5',
        'group-data-[variant=line]/tabs-list:data-active:after:opacity-100',
        className,
      )}
      {...rest}
    />
  )
}

type TabsContentProps = WithStringClassName<TabsPrimitive.Panel.Props>

export function TabsContent(props: TabsContentProps) {
  const { className, ...rest } = props

  return (
    <TabsPrimitive.Panel
      data-slot='tabs-content'
      className={cn('min-w-0 flex-1 rounded-md text-sm', className)}
      {...rest}
    />
  )
}
