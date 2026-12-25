import type { InputGroupAddonVariant, InputGroupButtonVariant } from '@detent/ui/recipes'

import { css, cx } from '@detent/ui/css'
import { inputGroup, inputGroupAddon, inputGroupButton } from '@detent/ui/recipes'

import { Button } from './button'
import { Input } from './input'
import { Textarea } from './textarea'

type InputGroupProps = React.ComponentProps<'div'>

export function InputGroup(props: InputGroupProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='input-group'
      // Preserve the div-based grouping API.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role='group'
      className={cx(inputGroup(), className)}
      {...rest}
    />
  )
}

type InputGroupAddonProps = React.ComponentProps<'div'> & InputGroupAddonVariant

export function InputGroupAddon(props: InputGroupAddonProps) {
  const { className, align = 'inline-start', onClick, ...rest } = props

  return (
    // Clicking the addon focuses the input; keyboard users focus the input directly.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <div
      // Preserve the div-based grouping API.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role='group'
      data-slot='input-group-addon'
      data-align={align}
      className={cx(inputGroupAddon({ align }), className)}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return

        if (event.target instanceof Element && event.target.closest('button, a, [role="button"]')) {
          return
        }
        event.currentTarget.parentElement
          ?.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea')
          ?.focus()
      }}
      {...rest}
    />
  )
}

type InputGroupButtonProps = {
  type?: 'button' | 'submit' | 'reset'
} & Omit<React.ComponentProps<typeof Button>, 'size' | 'type'> &
  InputGroupButtonVariant

export function InputGroupButton(props: InputGroupButtonProps) {
  const { className, type = 'button', variant = 'ghost', size = 'xs', ...rest } = props

  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cx(inputGroupButton({ size }), css({ _lowSpecificity: { boxShadow: 'none' } }), className)}
      {...rest}
    />
  )
}

type InputGroupTextProps = React.ComponentProps<'span'>

export function InputGroupText(props: InputGroupTextProps) {
  const { className, ...rest } = props

  return (
    <span
      className={cx(
        css({
          _lowSpecificity: {
            display: 'flex',
            gap: '2',
            alignItems: 'center',
            color: 'muted-foreground',
            fontSize: 'sm',
            lineHeight: 'sm',
          },
          '& svg': { pointerEvents: 'none' },
          '& :where(svg)': { boxSize: '4' },
        }),
        className,
      )}
      {...rest}
    />
  )
}

type InputGroupInputProps = React.ComponentProps<'input'>

export function InputGroupInput(props: InputGroupInputProps) {
  return <Input data-slot='input-group-control' {...props} />
}

type InputGroupTextareaProps = React.ComponentProps<'textarea'>

export function InputGroupTextarea(props: InputGroupTextareaProps) {
  return <Textarea data-slot='input-group-control' {...props} />
}
