import { cn } from '@nelsonlaidev/ui/cn'

export const textControl = cn(
  'detent-control w-full rounded-lg border border-input bg-panel px-3 text-base shadow-none hover:border-foreground/35 md:text-sm',
  'placeholder:text-muted-foreground read-only:text-copy disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-50',
  'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/15',
)

export const selectFrame =
  'relative inline-flex h-10 min-w-0 items-center rounded-lg border border-input bg-panel text-sm text-foreground detent-control focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring has-disabled:opacity-50 has-aria-invalid:border-destructive hover:border-foreground/35 hover:bg-surface touch-manipulation [&>svg]:pointer-events-none [&>svg]:absolute [&>svg]:size-4 [&>svg]:text-muted-foreground [&>svg:first-child]:left-3'
export const selectField =
  'size-full min-w-0 cursor-pointer appearance-none truncate bg-transparent pr-9 pl-3 text-start leading-[inherit] font-emphasis focus-visible:outline-none disabled:cursor-not-allowed'
