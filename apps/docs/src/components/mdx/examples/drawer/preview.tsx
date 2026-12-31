import { Button } from '@nelsonlaidev/ui/components/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@nelsonlaidev/ui/components/drawer'
import { Label } from '@nelsonlaidev/ui/components/label'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { useId, useState } from 'react'

export default function DrawerPreview() {
  const id = useId()
  const [modal, setModal] = useState(true)

  return (
    <div className='grid justify-items-center gap-5'>
      <div className='flex flex-wrap justify-center gap-3'>
        {(['down', 'up', 'left', 'right'] as const).map((direction) => (
          <Drawer key={direction} swipeDirection={direction} showSwipeHandle modal={modal}>
            <DrawerTrigger render={<Button variant='outline' className='capitalize' />}>{direction}</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader className='pb-4'>
                <DrawerTitle>{modal ? 'Modal drawer' : 'Non-modal drawer'}</DrawerTitle>
                <DrawerDescription>Swipe {direction} to close this drawer or use the button below.</DrawerDescription>
              </DrawerHeader>
              <DrawerFooter>
                <DrawerClose render={<Button />}>Close drawer</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        ))}
      </div>
      <Label htmlFor={id}>
        <Switch id={id} size='sm' checked={modal} onCheckedChange={setModal} />
        Modal
      </Label>
    </div>
  )
}
