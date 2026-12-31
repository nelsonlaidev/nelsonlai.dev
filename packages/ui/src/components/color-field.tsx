import { cn } from '@nelsonlaidev/ui/cn'
import { useId, useState } from 'react'

import { Input } from './input'
import { Label } from './label'

type ColorFieldProps = {
  label: string
  value: string
  onChange: (hex: string) => void
  pickerLabel?: string
  className?: string
  disabled?: boolean
  name?: string
}

export function ColorField(props: ColorFieldProps) {
  const { label, value, onChange, pickerLabel = `Pick ${label}`, className, disabled, name } = props
  const id = useId()
  const [draft, setDraft] = useState<string>()

  return (
    <div data-slot='color-field' className={cn('grid min-w-0 gap-2', className)}>
      <Label htmlFor={id}>{label}</Label>
      <div className='flex items-center gap-2'>
        <label
          className='relative size-10 shrink-0 overflow-hidden rounded-lg border border-input outline-offset-2 has-focus-visible:focus-outline has-disabled:opacity-50'
          style={{ backgroundColor: value }}
        >
          <input
            type='color'
            className='absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed'
            aria-label={pickerLabel}
            disabled={disabled}
            value={value}
            name={name}
            onChange={(event) => {
              setDraft(undefined)
              onChange(event.currentTarget.value)
            }}
          />
        </label>
        <Input
          id={id}
          className='font-mono'
          value={draft ?? value}
          disabled={disabled}
          spellCheck={false}
          autoComplete='off'
          onChange={(event) => {
            const text = event.currentTarget.value
            const hex = text.trim().replace(/^#/, '')
            if (/^[a-f\d]{6}$/i.test(hex)) {
              setDraft(undefined)
              onChange(`#${hex}`)
              return
            }

            setDraft(text)
            if (/^[a-f\d]{3}$/i.test(hex)) onChange(`#${hex.replaceAll(/./g, '$&$&')}`)
          }}
          onBlur={() => {
            setDraft(undefined)
          }}
        />
      </div>
    </div>
  )
}
