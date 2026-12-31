import { Logo } from '@nelsonlaidev/ui/components/logo'
import { Slider } from '@nelsonlaidev/ui/components/slider'
import { UITheme } from '@nelsonlaidev/ui/components/ui-provider'
import { useState } from 'react'

export default function LogoPreview() {
  const [width, setWidth] = useState(48)

  return (
    <div className='grid w-full gap-6'>
      <div className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-3'>
        <div className='grid h-28 place-items-center'>
          <Logo aria-label='Nelson Lai' width={width} />
        </div>
        {(['light', 'dark'] as const).map((theme) => (
          <UITheme theme={theme} key={theme} className='grid h-28 place-items-center rounded-lg border bg-background'>
            <Logo aria-label='Nelson Lai' width={width} variant={theme} />
          </UITheme>
        ))}
      </div>
      <Slider
        className='mx-auto w-full max-w-64'
        label='Width'
        value={width}
        min={24}
        max={80}
        unit='px'
        onValueChange={setWidth}
      />
    </div>
  )
}
