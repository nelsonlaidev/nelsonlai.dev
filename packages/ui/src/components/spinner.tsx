import { css, cx } from '@detent/ui/css'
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
      className={cx(
        css({
          animation: 'spin',
          _lowSpecificity: {
            flexShrink: '0',
            strokeWidth: '2.25',
            boxSize: '4',
          },
          _motionReduce: { animation: '[none]' },
        }),
        className,
      )}
      {...rest}
    />
  )
}
