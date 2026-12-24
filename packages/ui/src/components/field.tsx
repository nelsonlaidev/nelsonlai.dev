import type { FieldLegendVariant, FieldVariant } from '@detent/ui/recipes'
import type { WithStringClassName } from '../types'

import { Field as FieldPrimitive } from '@base-ui/react/field'
import { Fieldset } from '@base-ui/react/fieldset'
import { cx } from '@detent/ui/css'
import { field, fieldLegend } from '@detent/ui/recipes'
import { createContext, use, useMemo } from 'react'

import { Label } from './label'
import { Separator } from './separator'

const fieldStyles = field()

type FieldSetProps = React.ComponentProps<'fieldset'>

export function FieldSet(props: FieldSetProps) {
  const { className, ...rest } = props

  return <Fieldset.Root data-slot='field-set' className={cx(fieldStyles.set, className)} {...rest} />
}

type FieldLegendProps = FieldLegendVariant & React.ComponentProps<'legend'>

export function FieldLegend(props: FieldLegendProps) {
  const { className, variant = 'legend', ...rest } = props

  return (
    <legend
      data-slot='field-legend'
      data-variant={variant}
      className={cx(fieldLegend({ variant }), className)}
      {...rest}
    />
  )
}

type FieldGroupProps = React.ComponentProps<'div'>

export function FieldGroup(props: FieldGroupProps) {
  const { className, ...rest } = props

  return <div data-slot='field-group' className={cx(fieldStyles.group, className)} {...rest} />
}

const WithinFieldContext = createContext(false)
WithinFieldContext.displayName = 'WithinFieldContext'

type FieldProps = React.ComponentProps<'div'> &
  FieldVariant &
  Pick<FieldPrimitive.Root.Props, 'invalid' | 'disabled' | 'name' | 'validationMode'> & {
    'data-invalid'?: boolean | 'true' | 'false'
    'data-disabled'?: boolean | 'true' | 'false'
  }

export function Field(props: FieldProps) {
  const {
    className,
    orientation = 'vertical',
    children,
    invalid,
    disabled,
    'data-invalid': dataInvalid,
    'data-disabled': dataDisabled,
    ...rest
  } = props
  const hasError = invalid ?? (dataInvalid === true || dataInvalid === 'true')
  const inactive = disabled ?? (dataDisabled === true || dataDisabled === 'true')

  return (
    <FieldPrimitive.Root
      invalid={hasError}
      disabled={inactive}
      // Preserve the public div ref and grouping semantics for nested rows.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role='group'
      data-slot='field'
      data-orientation={orientation}
      className={cx(field({ orientation }).root, className)}
      {...rest}
      {...(hasError && { 'data-invalid': 'true' })}
      {...(inactive && { 'data-disabled': 'true' })}
    >
      <WithinFieldContext value={true}>{children}</WithinFieldContext>
    </FieldPrimitive.Root>
  )
}

type FieldContentProps = React.ComponentProps<'div'>

export function FieldContent(props: FieldContentProps) {
  const { className, ...rest } = props

  return <div data-slot='field-content' className={cx(fieldStyles.content, className)} {...rest} />
}

type FieldLabelProps = React.ComponentProps<typeof Label>

export function FieldLabel(props: FieldLabelProps) {
  const { className, ...rest } = props

  const Part = use(WithinFieldContext) ? FieldPrimitive.Label : Label
  return <Part data-slot='field-label' className={cx(fieldStyles.label, className)} {...rest} />
}

type FieldTitleProps = React.ComponentProps<'div'>

export function FieldTitle(props: FieldTitleProps) {
  const { className, ...rest } = props

  return <div data-slot='field-label' className={cx(fieldStyles.title, className)} {...rest} />
}

type FieldDescriptionProps = React.ComponentProps<'p'>

export function FieldDescription(props: FieldDescriptionProps) {
  const { className, ...rest } = props

  const Part = use(WithinFieldContext) ? FieldPrimitive.Description : 'p'
  return <Part data-slot='field-description' className={cx(fieldStyles.description, className)} {...rest} />
}

type FieldSeparatorProps = {
  children?: React.ReactNode
} & React.ComponentProps<'div'>

export function FieldSeparator(props: FieldSeparatorProps) {
  const { children, className, ...rest } = props

  return (
    <div
      data-slot='field-separator'
      data-content={!!children}
      className={cx(fieldStyles.separator, className)}
      {...rest}
    >
      <Separator className={fieldStyles.separatorLine} />
      {children && (
        <span className={fieldStyles.separatorContent} data-slot='field-separator-content'>
          {children}
        </span>
      )}
    </div>
  )
}

type FieldErrorProps = {
  errors?: Array<
    | {
        message?: string
      }
    | undefined
  >
} & React.ComponentProps<'div'>

export function FieldError(props: FieldErrorProps) {
  const { className, children, errors, ...rest } = props

  const content = useMemo((): React.ReactNode => {
    if (children) {
      return children
    }

    if (!errors?.length) {
      return null
    }

    const messages = [
      ...new Set(
        errors.flatMap((entry) => {
          const message = entry?.message?.trim()
          return message ? [message] : []
        }),
      ),
    ]

    if (messages.length < 2) return messages[0] ?? null

    return (
      <ul className={fieldStyles.errorList}>
        {messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    )
  }, [children, errors])

  if (!content) {
    return null
  }

  return (
    <div role='alert' data-slot='field-error' className={cx(fieldStyles.error, className)} {...rest}>
      {content}
    </div>
  )
}

export function FieldValidationMessage(props: WithStringClassName<FieldPrimitive.Error.Props>) {
  const { className, ...rest } = props
  return (
    <FieldPrimitive.Error
      data-slot='field-validation'
      className={cx(fieldStyles.validationMessage, className)}
      {...rest}
    />
  )
}
