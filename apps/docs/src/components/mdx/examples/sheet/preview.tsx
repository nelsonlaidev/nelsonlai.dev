import { Button } from '@nelsonlaidev/ui/components/button'
import { Label } from '@nelsonlaidev/ui/components/label'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@nelsonlaidev/ui/components/sheet'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { useId, useState } from 'react'

export default function SheetPreview() {
  const id = useId()
  const [showClose, setShowClose] = useState(true)
  const [showDate, setShowDate] = useState(false)

  return (
    <div className='grid justify-items-center gap-5'>
      <div className='flex flex-wrap justify-center gap-3'>
        {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
          <Sheet key={side}>
            <SheetTrigger render={<Button variant='outline' className='capitalize' />}>{side}</SheetTrigger>
            <SheetContent side={side} showCloseButton={showClose}>
              <SheetHeader className='pr-14'>
                <SheetTitle>Article settings</SheetTitle>
                <SheetDescription>Adjust the byline in this preview.</SheetDescription>
              </SheetHeader>
              <div className='grid gap-4 px-4'>
                <Label htmlFor={id + side}>
                  <Switch id={id + side} checked={showDate} onCheckedChange={setShowDate} />
                  Show date
                </Label>
                <p className='text-muted-foreground'>By Sam Lee{showDate && ' · May 12'}</p>
              </div>
              <SheetFooter>
                <SheetClose render={<Button />}>Done</SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        ))}
      </div>
      <Label htmlFor={id}>
        <Switch id={id} size='sm' checked={showClose} onCheckedChange={setShowClose} />
        Show close icon
      </Label>
    </div>
  )
}
