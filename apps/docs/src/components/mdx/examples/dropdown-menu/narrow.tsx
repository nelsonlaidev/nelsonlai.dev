import { Button } from '@nelsonlaidev/ui/components/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@nelsonlaidev/ui/components/dropdown-menu'

export default function NarrowMenu() {
  return (
    <div className='flex w-full justify-end'>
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
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
