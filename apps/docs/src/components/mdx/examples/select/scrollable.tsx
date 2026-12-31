import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@nelsonlaidev/ui/components/select'

const components = [
  'Alert dialog',
  'Avatar',
  'Badge',
  'Button',
  'Card',
  'Chart',
  'Dialog',
  'Drawer',
  'Dropdown menu',
  'Field',
  'Input',
  'Input group',
  'Label',
  'Native select',
  'Popover',
  'Scroll area',
  'Select',
  'Separator',
  'Sheet',
  'Sidebar',
  'Skeleton',
  'Slider',
  'Spinner',
  'Switch',
  'Table',
  'Tabs',
  'Textarea',
  'Toast',
  'Tooltip',
  'Tree view',
]

export default function ScrollableSelect() {
  return (
    <Select defaultValue='Button'>
      <SelectTrigger className='w-48' aria-label='Browse components'>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {components.map((name) => (
          <SelectItem key={name} value={name}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
