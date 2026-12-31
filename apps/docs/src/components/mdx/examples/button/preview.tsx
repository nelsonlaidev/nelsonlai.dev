import { Button } from '@nelsonlaidev/ui/components/button'
import { Input } from '@nelsonlaidev/ui/components/input'
import { Label } from '@nelsonlaidev/ui/components/label'
import { NativeSelect } from '@nelsonlaidev/ui/components/native-select'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { useId, useState } from 'react'

const variants = ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'] as const
const sizes = ['xs', 'sm', 'default', 'lg'] as const

export default function ButtonPreview() {
  const id = useId()
  const [label, setLabel] = useState('Save changes')
  const [variant, setVariant] = useState<(typeof variants)[number]>('default')
  const [size, setSize] = useState<(typeof sizes)[number]>('default')
  const [disabled, setDisabled] = useState(false)
  const [presses, setPresses] = useState(0)

  return (
    <div className='@container w-full min-w-0'>
      <div className='relative flex min-h-48 items-center justify-center px-5 py-12'>
        <Button
          variant={variant}
          size={size}
          disabled={disabled}
          className='max-w-full'
          onClick={() => {
            setPresses((count) => count + 1)
          }}
        >
          <span className='truncate'>{label.trim() || 'Save changes'}</span>
        </Button>
        <output className='absolute right-4 bottom-3 font-mono text-xs text-muted-foreground'>
          {presses > 0 && `${presses} ${presses === 1 ? 'press' : 'presses'}`}
        </output>
      </div>

      <div className='grid grid-cols-[1.3fr_1fr] gap-3 rounded-b-panel border-t bg-background p-4 @xs:grid-cols-2 @lg:grid-cols-[1fr_8.5rem_7rem_auto]'>
        <div className='grid min-w-0 gap-1.5 @max-xs:col-span-2'>
          <Label htmlFor={`${id}-label`}>Label</Label>
          <Input
            id={`${id}-label`}
            value={label}
            placeholder='Save changes'
            onChange={(event) => {
              setLabel(event.currentTarget.value)
            }}
          />
        </div>
        <div className='grid min-w-0 gap-1.5'>
          <Label htmlFor={`${id}-variant`}>Variant</Label>
          <NativeSelect
            id={`${id}-variant`}
            value={variant}
            onChange={(event) => {
              setVariant(variants[event.currentTarget.selectedIndex] ?? 'default')
            }}
          >
            {variants.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </NativeSelect>
        </div>
        <div className='grid min-w-0 gap-1.5'>
          <Label htmlFor={`${id}-size`}>Size</Label>
          <NativeSelect
            id={`${id}-size`}
            value={size}
            onChange={(event) => {
              setSize(sizes[event.currentTarget.selectedIndex] ?? 'default')
            }}
          >
            {sizes.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </NativeSelect>
        </div>
        <div className='grid gap-1.5 @max-xs:col-span-2 @max-xs:flex @max-xs:items-center @max-xs:justify-between'>
          <Label htmlFor={`${id}-disabled`}>Disabled</Label>
          <div className='flex h-10 items-center'>
            <Switch id={`${id}-disabled`} checked={disabled} onCheckedChange={setDisabled} />
          </div>
        </div>
      </div>
    </div>
  )
}
