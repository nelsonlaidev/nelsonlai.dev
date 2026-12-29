import { cn } from '@nelsonlaidev/ui/cn'

export const popupClassName = cn(
  'max-h-(--available-height) max-w-(--available-width) origin-(--transform-origin) rounded-xl bg-popover text-popover-foreground shadow-popup duration-(--control) ease-detent',
  'data-[side=bottom]:[--enter-y:-.5rem] data-[side=top]:[--enter-y:.5rem]',
  'data-[side=inline-end]:[--enter-x:-.5rem] data-[side=right]:[--enter-x:-.5rem]',
  'data-[side=inline-start]:[--enter-x:.5rem] data-[side=left]:[--enter-x:.5rem]',
  'data-open:animate-enter data-open:[--enter-scale:.98] data-closed:animate-exit data-closed:[--exit-scale:.98]',
)

export const hintPopupClassName =
  'z-50 inline-flex w-max max-w-[min(18rem,90vw)] items-center gap-1.5 rounded-[.48rem] bg-foreground px-[.68rem] py-[.42rem] text-[.82rem]/control tracking-[-.01em] wrap-anywhere text-background shadow-[0_4px_12px_#0001] motion-safe:transition-[opacity,translate] motion-safe:duration-(--control) motion-safe:ease-detent data-starting-style:translate-y-[3px] data-starting-style:opacity-0 data-ending-style:opacity-0'
