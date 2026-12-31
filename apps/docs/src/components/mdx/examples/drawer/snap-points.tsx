import { Button } from '@nelsonlaidev/ui/components/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@nelsonlaidev/ui/components/drawer'

export default function DrawerSnapPoints() {
  return (
    <Drawer showSwipeHandle snapPoints={[0.4, 0.8, 1]}>
      <DrawerTrigger render={<Button variant='outline' />}>View chapters</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Chapters</DrawerTitle>
          <DrawerDescription>Drag the handle up to reveal more chapters.</DrawerDescription>
        </DrawerHeader>
        <DrawerClose render={<Button variant='outline' className='m-4 self-center' />}>Close chapters</DrawerClose>
        <ol className='list-inside list-decimal divide-y overflow-y-auto px-4'>
          {[
            'Layout',
            'Typography',
            'Color',
            'Spacing',
            'Icons',
            'Motion',
            'Controls',
            'Navigation',
            'Feedback',
            'Overlays',
          ].map((chapter) => (
            <li key={chapter} className='py-4 marker:text-muted-foreground'>
              {chapter}
            </li>
          ))}
        </ol>
      </DrawerContent>
    </Drawer>
  )
}
