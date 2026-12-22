import { cn } from 'cn'

const actionLayout = cn(
  'studio-action inline-flex min-h-12 items-center justify-center gap-[.58rem] rounded-lg border px-[1.24rem] text-[.974rem] font-medium tracking-[-.02em]',
  'motion-safe:active:transform-[translateY(1px)] [&>svg]:h-[1.2rem] [&>svg]:w-[1.12rem] [&>svg]:stroke-[1.7]',
  'max-[921px]:px-3.75 max-[921px]:text-[.92rem] max-[561px]:min-h-[2.85rem] max-[376px]:gap-1.5 max-[376px]:px-3 max-[376px]:text-[.87rem]',
)

const outlineStyle =
  'border-(--edge) bg-(--white) hover:bg-[color-mix(in_srgb,var(--white)_60%,var(--wash))] hover:border-(--edge-hover)'

export const actionStyle = cn(actionLayout, outlineStyle)
export const primaryStyle =
  'bg-foreground text-background border-transparent hover:border-transparent hover:bg-[color-mix(in_srgb,var(--ink)_89%,var(--bg))] shadow-[inset_0_1px_0_#ffffff26] in-data-[theme=dark]:shadow-none'
