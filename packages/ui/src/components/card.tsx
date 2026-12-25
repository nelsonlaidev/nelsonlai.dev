import type { CardVariant } from '@detent/ui/recipes'

import { cx } from '@detent/ui/css'
import { card } from '@detent/ui/recipes'

const cardStyles = card()

type CardProps = CardVariant & React.ComponentProps<'div'>

export function Card(props: CardProps) {
  const { className, size = 'default', ...rest } = props

  return <div data-slot='card' data-size={size} className={cx(card({ size }).root, className)} {...rest} />
}

type CardHeaderProps = React.ComponentProps<'div'>

export function CardHeader(props: CardHeaderProps) {
  const { className, ...rest } = props

  return <div data-slot='card-header' className={cx(cardStyles.header, className)} {...rest} />
}

type CardTitleProps = React.ComponentProps<'div'>

export function CardTitle(props: CardTitleProps) {
  const { className, ...rest } = props

  return <div data-slot='card-title' className={cx(cardStyles.title, className)} {...rest} />
}

type CardDescriptionProps = React.ComponentProps<'div'>

export function CardDescription(props: CardDescriptionProps) {
  const { className, ...rest } = props

  return <div data-slot='card-description' className={cx(cardStyles.description, className)} {...rest} />
}

type CardActionProps = React.ComponentProps<'div'>

export function CardAction(props: CardActionProps) {
  const { className, ...rest } = props

  return <div data-slot='card-action' className={cx(cardStyles.action, className)} {...rest} />
}

type CardContentProps = React.ComponentProps<'div'>

export function CardContent(props: CardContentProps) {
  const { className, ...rest } = props

  return <div data-slot='card-content' className={cx(cardStyles.content, className)} {...rest} />
}

type CardFooterProps = React.ComponentProps<'div'>

export function CardFooter(props: CardFooterProps) {
  const { className, ...rest } = props

  return <div data-slot='card-footer' className={cx(cardStyles.footer, className)} {...rest} />
}
