import { Label } from '@nelsonlaidev/ui/components/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@nelsonlaidev/ui/components/select'
import { useId, useState } from 'react'

export default function SelectPreview() {
  const id = useId()
  const [value, setValue] = useState<string | null>(null)

  return (
    <div className='grid w-full max-w-56 gap-2'>
      <Label htmlFor={id}>Component</Label>
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger id={id} className='w-full'>
          <SelectValue placeholder='Choose a component' />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Controls</SelectLabel>
            {['Button', 'Input', 'Select'].map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Unavailable</SelectLabel>
            <SelectItem value='Slider' disabled>
              Slider
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}
