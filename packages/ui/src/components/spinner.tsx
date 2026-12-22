import { cn } from 'cn'
import { LoaderCircleIcon } from 'lucide-react'

import { useUITranslation } from './ui-provider'

type SpinnerProps = React.ComponentProps<'svg'>

export function Spinner(props: SpinnerProps) {
  const { className, 'aria-label': ariaLabel, ...rest } = props
  const isHidden = rest['aria-hidden'] === true || rest['aria-hidden'] === 'true'
  const label = useUITranslation('loading', ariaLabel, !isHidden && !rest['aria-labelledby'])

  return (
    <LoaderCircleIcon
      data-slot='spinner'
      role={isHidden ? undefined : 'status'}
      aria-label={label}
      className={cn(
        'size-4 shrink-0 animate-spin stroke-[2.25] animation-duration-[800ms] motion-reduce:animate-none',
        className,
      )}
      {...rest}
    />
  )
}
