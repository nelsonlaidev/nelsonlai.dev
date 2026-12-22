import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import { cn } from 'cn'

type SwitchProps = {
  size?: 'sm' | 'default'
} & SwitchPrimitive.Root.Props

export function Switch(props: SwitchProps) {
  const { className, size = 'default', ...rest } = props

  return (
    <SwitchPrimitive.Root
      data-slot='switch'
      data-size={size}
      className={cn(
        'peer group/switch relative inline-flex shrink-0 items-center rounded-full border-2 border-transparent detent-control',
        'after:absolute after:-inset-x-1 after:-inset-y-2 pointer-coarse:after:-inset-y-3.5',
        'aria-invalid:ring-2',
        'data-[size=default]:h-5 data-[size=default]:w-9 data-[size=sm]:h-4 data-[size=sm]:w-7',
        'aria-invalid:border-destructive/50 aria-invalid:ring-destructive/40',
        'data-checked:bg-primary data-unchecked:bg-muted-foreground/75',
        'data-disabled:cursor-not-allowed data-disabled:opacity-50',
        className,
      )}
      {...rest}
    >
      <SwitchPrimitive.Thumb
        data-slot='switch-thumb'
        className={cn(
          'pointer-events-none block rounded-full bg-white shadow-key transition-transform duration-(--control) ease-detent',
          'group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3',
          'data-checked:translate-x-full',
          'rtl:data-checked:-translate-x-full',
          'data-checked:bg-primary-foreground',
          'group-data-[size=default]/switch:data-unchecked:translate-x-0',
          'group-data-[size=sm]/switch:data-unchecked:translate-x-0',
        )}
      />
    </SwitchPrimitive.Root>
  )
}
