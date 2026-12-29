import { cn } from '@nelsonlaidev/ui/cn'

export const pageWidth = 'mx-auto w-[min(84%,1180px)] max-[1101px]:w-[89%] max-[921px]:w-[91%] max-[561px]:w-[89.5%]'

export const infoPage = `${pageWidth} pt-(--page-inset)`
export const infoTitle =
  '-ml-[.056em] text-[clamp(3.6rem,6.2vw,5.6rem)] leading-display font-heading tracking-display text-balance wrap-anywhere max-[801px]:text-[clamp(2.65rem,12vw,4.35rem)] after:ml-[.063em] after:inline-block after:size-[.117em] after:rounded-[20%] after:bg-orange'
export const deviceTitle = `${infoTitle} cjk:tracking-normal`

const catalogField =
  'relative flex h-[2.65rem] items-center border bg-panel text-[.92rem] leading-normal focus-within:outline-2 max-[761px]:h-[2.8rem]'

export const catalogSearch = `${catalogField} min-w-0 rounded-control focus-within:outline-offset-[3px] focus-within:outline-ring max-[761px]:flex-auto`
export const catalogSort = `${catalogField} rounded-lg border-edge hover:border-foreground/35 hover:bg-surface [&>svg]:left-3 [&>svg]:size-4 [&>svg]:stroke-[1.7] [&>svg]:text-muted-foreground [&>svg:last-child]:right-[.7rem] [&>svg:last-child]:left-auto! [&>svg:last-child]:w-[.9rem]`
export const catalogIcon =
  '[&_label>svg]:pointer-events-none [&_label>svg]:absolute [&_label>svg]:left-[.85rem] [&_label>svg]:h-[1.2rem] [&_label>svg]:w-[1.04rem] [&_label>svg]:stroke-[1.7] [&_label>svg]:text-copy'

export const infoIntro = 'mt-4 max-w-[44em] text-[clamp(1.05rem,1.42vw,1.25rem)] text-pretty text-copy'
export const infoSection =
  'relative border-t before:absolute before:-top-1 before:left-0 before:h-2 before:border-l before:border-foreground/36'
export const infoStage =
  'relative isolate before:absolute before:inset-0 before:-z-1 before:bg-[radial-gradient(var(--foreground)_.74px,transparent_1px)] before:bg-center before:bg-size-[16px_16px] before:mask-[radial-gradient(ellipse,black_59%,transparent_83%)] before:opacity-16'

export const infoHeading =
  'text-[clamp(1.8rem,2.45vw,2.35rem)] font-heading tracking-heading leading-heading cjk:tracking-normal'

export const adjacent =
  'block w-fit max-w-full leading-[1.38] wrap-anywhere [&_small]:mb-[.3rem] [&_small]:block [&_small]:text-[.89rem] [&_small]:text-muted-foreground [&_strong]:text-[1.1rem] [&_strong]:font-[550] [&_strong]:tracking-[-.026em] hover:[&_strong]:underline hover:[&_strong]:decoration-orange hover:[&_strong]:underline-offset-[.23em] max-[801px]:[&_strong]:text-[1.02rem]'
export const stepControls = cn(
  'flex items-center gap-[.45rem] max-[441px]:gap-[.35rem] [&_svg]:size-5 [&>button:disabled]:cursor-not-allowed [&>button:disabled]:opacity-35',
  '[&>button]:grid [&>button]:size-[2.64rem] [&>button]:place-items-center [&>button]:rounded-lg [&>button]:border [&>button]:border-edge [&>button]:bg-panel pointer-coarse:[&>button]:size-11',
  '[&>button:enabled]:hover:border-edge-hover [&>button:enabled]:hover:bg-muted [&>button:enabled:active]:bg-muted motion-safe:[&>button:enabled:active]:transform-[translateY(1px)]',
)
