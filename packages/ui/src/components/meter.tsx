import { cn } from '@nelsonlaidev/ui/cn'

type MeterProps = React.ComponentProps<'meter'>

export function Meter(props: MeterProps) {
  const { className, ...rest } = props

  return (
    <meter
      data-slot='meter'
      className={cn(
        'block h-2 w-full appearance-none overflow-hidden rounded-full border-0 bg-muted',
        '[&::-webkit-meter-bar]:h-full [&::-webkit-meter-bar]:border-0 [&::-webkit-meter-bar]:bg-muted [&::-webkit-meter-bar]:bg-none [&::-webkit-meter-inner-element]:h-full',
        '[&::-webkit-meter-even-less-good-value]:bg-destructive [&::-webkit-meter-even-less-good-value]:bg-none [&::-webkit-meter-optimum-value]:bg-foreground [&::-webkit-meter-optimum-value]:bg-none [&::-webkit-meter-suboptimum-value]:bg-signal [&::-webkit-meter-suboptimum-value]:bg-none',
        '[&:-moz-meter-sub-optimum::-moz-meter-bar]:bg-signal [&:-moz-meter-sub-sub-optimum::-moz-meter-bar]:bg-destructive [&::-moz-meter-bar]:bg-foreground [&::-moz-meter-bar]:bg-none',
        className,
      )}
      {...rest}
    />
  )
}
