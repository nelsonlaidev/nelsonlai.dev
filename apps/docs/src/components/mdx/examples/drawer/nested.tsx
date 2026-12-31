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

export default function NestedDrawer() {
  return (
    <Drawer showSwipeHandle>
      <DrawerTrigger render={<Button variant='outline' />}>View draft</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className='pb-4'>
          <DrawerTitle>A dial study</DrawerTitle>
          <DrawerDescription>Draft · 240 words</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Drawer showSwipeHandle>
            <DrawerTrigger render={<Button />}>View revision history</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader className='pb-4'>
                <DrawerTitle>Revision history</DrawerTitle>
                <DrawerDescription>Latest edit · Added a diagram of the dial.</DrawerDescription>
              </DrawerHeader>
              <DrawerFooter>
                <DrawerClose render={<Button />}>Back to draft</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
          <DrawerClose render={<Button variant='outline' />}>Close draft</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
