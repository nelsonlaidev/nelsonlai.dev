import { Button } from '@nelsonlaidev/ui/components/button'
import { ButtonGroup } from '@nelsonlaidev/ui/components/button-group'
import { MinusIcon, PlusIcon } from 'lucide-react'
import { useState } from 'react'

export default function ButtonGroupPreview() {
  const [zoom, setZoom] = useState(100)

  return (
    <ButtonGroup aria-label='Zoom'>
      <Button
        variant='outline'
        size='icon'
        aria-label='Zoom out'
        disabled={zoom <= 50}
        onClick={() => {
          setZoom(zoom - 25)
        }}
      >
        <MinusIcon aria-hidden='true' />
      </Button>
      <Button
        variant='outline'
        className='w-20 tabular-nums'
        aria-label={`Reset zoom, currently ${zoom}%`}
        onClick={() => {
          setZoom(100)
        }}
      >
        {zoom}%
      </Button>
      <Button
        variant='outline'
        size='icon'
        aria-label='Zoom in'
        disabled={zoom >= 200}
        onClick={() => {
          setZoom(zoom + 25)
        }}
      >
        <PlusIcon aria-hidden='true' />
      </Button>
    </ButtonGroup>
  )
}
