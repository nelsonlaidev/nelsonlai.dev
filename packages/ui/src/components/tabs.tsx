import type { TabsVariant } from '@detent/ui/recipes'
import type { WithStringClassName } from '../types'

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { cx } from '@detent/ui/css'
import { tabs } from '@detent/ui/recipes'

const tabsStyles = tabs()

type TabsProps = WithStringClassName<TabsPrimitive.Root.Props>

export function Tabs(props: TabsProps) {
  const { className, orientation = 'horizontal', ...rest } = props

  return (
    <TabsPrimitive.Root
      data-slot='tabs'
      data-orientation={orientation}
      orientation={orientation}
      className={cx(tabsStyles.root, className)}
      {...rest}
    />
  )
}

type TabsListProps = WithStringClassName<TabsPrimitive.List.Props> & TabsVariant

export function TabsList(props: TabsListProps) {
  const { className, variant = 'default', ...rest } = props

  return (
    <TabsPrimitive.List
      data-slot='tabs-list'
      data-variant={variant}
      className={cx(tabs({ variant }).list, className)}
      {...rest}
    />
  )
}

type TabsTriggerProps = WithStringClassName<TabsPrimitive.Tab.Props>

export function TabsTrigger(props: TabsTriggerProps) {
  const { className, ...rest } = props

  return <TabsPrimitive.Tab data-slot='tabs-trigger' className={cx(tabsStyles.trigger, className)} {...rest} />
}

type TabsContentProps = WithStringClassName<TabsPrimitive.Panel.Props>

export function TabsContent(props: TabsContentProps) {
  const { className, ...rest } = props

  return <TabsPrimitive.Panel data-slot='tabs-content' className={cx(tabsStyles.content, className)} {...rest} />
}
