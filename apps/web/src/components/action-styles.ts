import { cn } from '@nelsonlaidev/ui/cn'

const actionLayout = cn(
  'studio-action inline-flex items-center justify-center rounded-control border font-medium tracking-label',
  'disabled:cursor-not-allowed disabled:opacity-48 motion-safe:active:transform-[translateY(1px)] [&>svg]:h-[1.2rem] [&>svg]:w-[1.12rem] [&>svg]:stroke-[1.7]',
)
const actionSize = cn(
  'min-h-12 gap-[.58rem] px-[1.24rem] text-[.974rem]',
  'max-[921px]:px-3.75 max-[921px]:text-[.92rem] max-[561px]:min-h-[2.85rem] max-[376px]:gap-1.5 max-[376px]:px-3 max-[376px]:text-[.87rem]',
)
const actionOutline =
  'border-border bg-panel hover:border-edge-hover hover:bg-[color-mix(in_srgb,var(--panel)_60%,var(--muted))]'

export const primaryStyle = cn(
  'border-transparent bg-foreground text-background hover:border-transparent hover:bg-[color-mix(in_srgb,var(--foreground)_89%,var(--background))] dark:shadow-none',
  // Keep the default key shadow on Detent buttons.
  'not-data-[slot=button]:shadow-[inset_0_1px_0_#ffffff26] dark:not-data-[slot=button]:shadow-none',
)

export const actionStyle = cn(actionLayout, actionSize, actionOutline)
export const primaryActionStyle = cn(actionLayout, actionSize, primaryStyle)
export const collectionAction = cn(
  actionLayout,
  actionOutline,
  'min-h-[2.6rem] gap-[.55rem] px-4 text-compact max-[761px]:min-h-11',
)
