import type { VariantProps } from 'class-variance-authority'
import type { WithStringClassName } from '../types'

import { Field as FieldPrimitive } from '@base-ui/react/field'
import { Fieldset } from '@base-ui/react/fieldset'
import { cn } from '@nelsonlaidev/ui/cn'
import { cva } from 'class-variance-authority'
import { createContext, use, useMemo } from 'react'

import { Label } from './label'
import { Separator } from './separator'

type FieldSetProps = React.ComponentProps<'fieldset'>

export function FieldSet(props: FieldSetProps) {
  const { className, ...rest } = props

  return (
    <Fieldset.Root
      data-slot='field-set'
      className={cn(
        'flex flex-col gap-6 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3',
        className,
      )}
      {...rest}
    />
  )
}

type FieldLegendProps = {
  variant?: 'legend' | 'label'
} & React.ComponentProps<'legend'>

export function FieldLegend(props: FieldLegendProps) {
  const { className, variant = 'legend', ...rest } = props

  return (
    <legend
      data-slot='field-legend'
      data-variant={variant}
      className={cn(
        'mb-3 font-semibold tracking-tight data-[variant=label]:text-sm data-[variant=legend]:text-base',
        className,
      )}
      {...rest}
    />
  )
}

type FieldGroupProps = React.ComponentProps<'div'>

export function FieldGroup(props: FieldGroupProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='field-group'
      className={cn(
        'group/field-group @container/field-group flex w-full flex-col gap-6',
        'data-[slot=checkbox-group]:gap-3',
        '*:data-[slot=field-group]:gap-4',
        className,
      )}
      {...rest}
    />
  )
}

const fieldVariants = cva('group/field flex w-full min-w-0 gap-2 data-invalid:text-destructive', {
  variants: {
    orientation: {
      vertical: 'flex-col *:w-full [&>.sr-only]:w-px',
      horizontal: [
        'flex-row items-center',
        'has-[>[data-slot=field-content]]:items-start',
        '*:data-[slot=field-label]:flex-auto',
        'has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
      ],
      responsive: [
        'flex-col',
        '*:w-full',
        '@md/field-group:flex-row @md/field-group:items-center',
        '@md/field-group:*:w-auto',
        '@md/field-group:has-[>[data-slot=field-content]]:items-start',
        '@md/field-group:*:data-[slot=field-label]:flex-auto',
        '[&>.sr-only]:w-px',
        '@md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
      ],
    },
  },
  defaultVariants: {
    orientation: 'vertical',
  },
})

const WithinFieldContext = createContext(false)
WithinFieldContext.displayName = 'WithinFieldContext'

type FieldProps = React.ComponentProps<'div'> &
  VariantProps<typeof fieldVariants> &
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
      className={cn(fieldVariants({ orientation }), className)}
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

  return (
    <div
      data-slot='field-content'
      className={cn('group/field-content flex flex-1 flex-col gap-1 leading-snug', className)}
      {...rest}
    />
  )
}

type FieldLabelProps = React.ComponentProps<typeof Label>

export function FieldLabel(props: FieldLabelProps) {
  const { className, ...rest } = props

  const Part = use(WithinFieldContext) ? FieldPrimitive.Label : Label
  return (
    <Part
      data-slot='field-label'
      className={cn(
        'group/field-label peer/field-label flex w-fit items-center gap-2 text-sm/snug font-medium',
        'group-data-[disabled=true]/field:opacity-50',
        'has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border',
        'has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-muted/50',
        'outline-offset-2 has-[>[data-slot=field]]:has-focus-visible:focus-outline',
        'has-[>[data-slot=field]]:**:data-[slot=switch]:outline-none',
        '*:data-[slot=field]:p-3',
        'has-data-checked:border-foreground/45 has-data-checked:bg-surface',
        'has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col',
        className,
      )}
      {...rest}
    />
  )
}

type FieldTitleProps = React.ComponentProps<'div'>

export function FieldTitle(props: FieldTitleProps) {
  const { className, ...rest } = props

  return (
    <div
      data-slot='field-label'
      className={cn(
        'flex w-fit items-center gap-2 text-sm font-medium group-data-[disabled=true]/field:opacity-50',
        className,
      )}
      {...rest}
    />
  )
}

type FieldDescriptionProps = React.ComponentProps<'p'>

export function FieldDescription(props: FieldDescriptionProps) {
  const { className, ...rest } = props

  const Part = use(WithinFieldContext) ? FieldPrimitive.Description : 'p'
  return (
    <Part
      data-slot='field-description'
      className={cn(
        'text-start text-sm/relaxed font-normal text-muted-foreground',
        'group-has-data-horizontal/field:text-balance',
        '[[data-variant=legend]+&]:-mt-1.5',
        'last:mt-0 nth-last-2:-mt-1',
        '[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
        className,
      )}
      {...rest}
    />
  )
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
      className={cn('relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2', className)}
      {...rest}
    >
      <Separator className='absolute inset-0 top-1/2' />
      {children && (
        <span
          className='relative mx-auto block w-fit bg-background px-2 text-muted-foreground'
          data-slot='field-separator-content'
        >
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
      <ul className='ml-4 flex list-disc flex-col gap-1'>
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
    <div
      role='alert'
      data-slot='field-error'
      className={cn('text-caption/5 font-medium text-destructive', className)}
      {...rest}
    >
      {content}
    </div>
  )
}

export function FieldValidationMessage(props: WithStringClassName<FieldPrimitive.Error.Props>) {
  const { className, ...rest } = props
  return (
    <FieldPrimitive.Error
      data-slot='field-validation'
      className={typeof className === 'function' ? className : cn('text-caption/5 text-destructive', className)}
      {...rest}
    />
  )
}
