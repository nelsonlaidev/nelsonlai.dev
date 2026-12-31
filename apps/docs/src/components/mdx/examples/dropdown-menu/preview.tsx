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

export default function DropdownMenuPreview() {
  const [grid, setGrid] = useState(true)
  const [density, setDensity] = useState('Comfortable')
  const [action, setAction] = useState('')

  return (
    <div className='grid justify-items-center gap-4'>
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
              Copy page link<DropdownMenuShortcut>Enter</DropdownMenuShortcut>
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
                <DropdownMenuRadioItem value='Comfortable'>Comfortable</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value='Compact'>Compact</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant='destructive'
            onClick={() => {
              setAction('Sample draft discarded')
            }}
          >
            Discard draft
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <output className='text-center text-sm text-muted-foreground'>
        Grid {grid ? 'on' : 'off'} · {density}
        {action && <span className='block'>{action}</span>}
      </output>
    </div>
  )
}
