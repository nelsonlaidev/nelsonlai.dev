import { Slider as Primitive } from '@base-ui/react/slider'
import { cx } from '@detent/ui/css'
import { slider } from '@detent/ui/recipes'

const sliderStyles = slider()

type SliderProps = Omit<Primitive.Root.Props<number>, 'children' | 'orientation' | 'className' | 'render'> & {
  label: string
  className?: string
  unit?: string
}

export function Slider(props: SliderProps) {
  const { label, className, unit, ...rest } = props
  return (
    <Primitive.Root data-slot='slider' className={cx(sliderStyles.root, className)} {...rest}>
      <div className={sliderStyles.header}>
        <Primitive.Label className={sliderStyles.label}>{label}</Primitive.Label>
        <span className={sliderStyles.value}>
          <Primitive.Value /> {unit}
        </span>
      </div>
      <Primitive.Control className={sliderStyles.control}>
        <Primitive.Track className={sliderStyles.track}>
          <Primitive.Indicator className={sliderStyles.indicator} />
          <Primitive.Thumb className={sliderStyles.thumb} />
        </Primitive.Track>
      </Primitive.Control>
    </Primitive.Root>
  )
}
