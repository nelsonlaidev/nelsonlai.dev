import { Slider as Primitive } from '@base-ui/react/slider'
import { cn } from '@nelsonlaidev/ui/cn'

type SliderProps = Omit<Primitive.Root.Props<number>, 'children' | 'orientation' | 'className' | 'render'> & {
  label: string
  className?: string
  unit?: string
}

export function Slider(props: SliderProps) {
  const { label, className, unit, ...rest } = props
  return (
    <Primitive.Root
      data-slot='slider'
      className={cn('group/slider grid min-w-0 select-none data-disabled:opacity-50', className)}
      {...rest}
    >
      <div className='flex items-center justify-between gap-4'>
        <Primitive.Label className='text-sm font-medium'>{label}</Primitive.Label>
        <span className='font-mono text-xs text-copy tabular-nums'>
          <Primitive.Value /> {unit}
        </span>
      </div>
      <Primitive.Control className='flex h-11 w-full touch-none items-center group-data-disabled/slider:cursor-not-allowed'>
        <Primitive.Track className='relative h-1 w-full rounded-full bg-input'>
          <Primitive.Indicator className='rounded-full bg-foreground' />
          <Primitive.Thumb
            getAriaValueText={unit ? (formatted) => `${formatted} ${unit}` : undefined}
            className='size-5 rounded-full border border-input bg-panel shadow-key has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring dark:border-foreground/65 dark:bg-foreground'
          />
        </Primitive.Track>
      </Primitive.Control>
    </Primitive.Root>
  )
}
