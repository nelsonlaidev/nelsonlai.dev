import { Button } from '@nelsonlaidev/ui/components/button'
import { Input } from '@nelsonlaidev/ui/components/input'
import { Label } from '@nelsonlaidev/ui/components/label'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@nelsonlaidev/ui/components/popover'
import { useId, useState } from 'react'

export default function PopoverPreview() {
  const id = useId()
  const [width, setWidth] = useState('320')

  return (
    <div className='flex flex-wrap justify-center gap-3'>
      {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
        <Popover key={side}>
          <PopoverTrigger render={<Button variant='outline' className='capitalize' />}>{side}</PopoverTrigger>
          <PopoverContent side={side} align='start' collisionPadding={12} className='max-w-[calc(100vw-24px)]'>
            <PopoverHeader>
              <PopoverTitle>Canvas size</PopoverTitle>
              <PopoverDescription>All four controls share this width.</PopoverDescription>
            </PopoverHeader>
            <div className='grid gap-2'>
              <Label htmlFor={id + side}>Width in pixels</Label>
              <Input
                id={id + side}
                type='number'
                min={1}
                value={width}
                onChange={(event) => {
                  setWidth(event.currentTarget.value)
                }}
              />
            </div>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  )
}
