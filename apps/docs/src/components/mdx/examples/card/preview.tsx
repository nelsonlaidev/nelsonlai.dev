import { Button } from '@nelsonlaidev/ui/components/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@nelsonlaidev/ui/components/card'
import { MinusIcon, PlusIcon } from 'lucide-react'
import { useState } from 'react'

export default function CardPreview() {
  const [size, setSize] = useState(18)

  return (
    <Card className='w-full max-w-sm'>
      <CardHeader>
        <CardTitle>Reading</CardTitle>
        <CardDescription>Adjust the sample text.</CardDescription>
        <CardAction>
          <Button
            variant='ghost'
            size='sm'
            disabled={size === 18}
            onClick={() => {
              setSize(18)
            }}
          >
            Reset
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p style={{ fontSize: size }}>A thin line marks the edge of the dial.</p>
      </CardContent>
      <CardFooter className='border-t'>
        <Button
          size='icon-sm'
          variant='outline'
          aria-label='Decrease text size'
          disabled={size === 14}
          onClick={() => {
            setSize(size - 2)
          }}
        >
          <MinusIcon aria-hidden='true' />
        </Button>
        <output className='w-14 text-center font-mono text-xs'>{size} px</output>
        <Button
          size='icon-sm'
          variant='outline'
          aria-label='Increase text size'
          disabled={size === 24}
          onClick={() => {
            setSize(size + 2)
          }}
        >
          <PlusIcon aria-hidden='true' />
        </Button>
      </CardFooter>
    </Card>
  )
}
