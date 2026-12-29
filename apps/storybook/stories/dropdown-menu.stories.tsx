import { Button } from '@nelsonlaidev/ui/components/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@nelsonlaidev/ui/components/dropdown-menu'
import { useState } from 'react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component:
          'Use the arrow keys to navigate actions and the submenu. A separate trailing column holds shortcuts and selection marks.',
      },
    },
  },
  title: 'Overlays/Dropdown menu',
})

function MenuExample() {
  const [grid, setGrid] = useState(true)
  const [density, setDensity] = useState('comfortable')
  const [action, setAction] = useState('No action')

  return (
    <div className='space-y-4'>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant='outline' />}>Draft options</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Draft settings</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(location.href)
                  setAction('Link copied')
                } catch {
                  setAction('Clipboard unavailable')
                }
              }}
            >
              Copy link<DropdownMenuShortcut>⌘ C</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem disabled>Move to archive</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
            Show grid
          </DropdownMenuCheckboxItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Density</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
                <DropdownMenuRadioItem value='comfortable'>Comfortable</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value='compact'>Compact</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant='destructive'
            onClick={() => {
              setAction('Draft discarded')
            }}
          >
            Discard draft
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <output className='block text-sm text-copy'>
        {action}; grid {grid ? 'on' : 'off'}; {density}
      </output>
    </div>
  )
}

export const ItemsAndSubmenu = meta.story({
  render: () => <MenuExample />,
})

export const NarrowViewport = meta.story({
  render: () => (
    <div className='flex justify-end'>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant='outline' />}>Article options</DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-60'>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Reading preferences</DropdownMenuLabel>
            <DropdownMenuCheckboxItem defaultChecked>
              Remember the last reading position on this device
            </DropdownMenuCheckboxItem>
            <DropdownMenuItem disabled>Open in another window</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            Copy link<DropdownMenuShortcut>⌘ C</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
})
