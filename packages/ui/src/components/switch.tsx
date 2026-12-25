import type { SwitchControlVariant } from '@detent/ui/recipes'
import type { WithStringClassName } from '../types'

import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import { cx } from '@detent/ui/css'
import { switchControl } from '@detent/ui/recipes'

type SwitchProps = SwitchControlVariant & WithStringClassName<SwitchPrimitive.Root.Props>

export function Switch(props: SwitchProps) {
  const { className, size = 'default', ...rest } = props

  const styles = switchControl({ size })

  return (
    <SwitchPrimitive.Root data-slot='switch' data-size={size} className={cx(styles.root, className)} {...rest}>
      <SwitchPrimitive.Thumb data-slot='switch-thumb' className={styles.thumb} />
    </SwitchPrimitive.Root>
  )
}
