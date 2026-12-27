import { cn } from '@nelsonlaidev/ui/cn'

type CardProps = {
  size?: 'default' | 'sm'
} & React.ComponentProps<'div'>

export function Card(props: CardProps) {
  const { className, size = 'default', ...rest } = props

  return (
    <div
      data-slot='card'
      data-size={size}
      className={cn(
        'group/card flex min-w-0 flex-col gap-(--card-spacing) overflow-hidden rounded-2xl border bg-panel py-(--card-spacing)',
        'text-sm text-card-foreground [--card-spacing:--spacing(5)] sm:[--card-spacing:--spacing(6)]',
        'has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(4)]',
        '*:[img:first-child]:rounded-t-2xl *:[img:last-child]:rounded-b-2xl',
        className,
      )}
      {...rest}
    />
  )
}

type CardHeaderProps = React.ComponentProps<'div'>

export function CardHeader(props: CardHeaderProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='card-header'
      className={cn(
        'group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-2xl px-(--card-spacing)',
        'has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]',
        '[.border-b]:pb-(--card-spacing)',
        className,
      )}
      {...rest}
    />
  )
}

type CardTitleProps = React.ComponentProps<'div'>

export function CardTitle(props: CardTitleProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='card-title'
      className={cn(
        'font-sans text-lg font-semibold tracking-tight text-balance group-data-[size=sm]/card:text-sm/[normal]',
        className,
      )}
      {...rest}
    />
  )
}

type CardDescriptionProps = React.ComponentProps<'div'>

export function CardDescription(props: CardDescriptionProps) {
  const { className, ...rest } = props

  return <div data-slot='card-description' className={cn('text-sm/relaxed text-copy', className)} {...rest} />
}

type CardActionProps = React.ComponentProps<'div'>

export function CardAction(props: CardActionProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='card-action'
      className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)}
      {...rest}
    />
  )
}

type CardContentProps = React.ComponentProps<'div'>

export function CardContent(props: CardContentProps) {
  const { className, ...rest } = props

  return <div data-slot='card-content' className={cn('flex flex-col gap-3 px-(--card-spacing)', className)} {...rest} />
}

type CardFooterProps = React.ComponentProps<'div'>

export function CardFooter(props: CardFooterProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='card-footer'
      className={cn(
        'flex flex-wrap items-center gap-2 rounded-b-2xl px-(--card-spacing) [.border-t]:pt-(--card-spacing)',
        className,
      )}
      {...rest}
    />
  )
}
