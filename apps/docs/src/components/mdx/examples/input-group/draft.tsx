import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from '@nelsonlaidev/ui/components/input-group'
import { PlusIcon } from 'lucide-react'
import { useState } from 'react'

export default function InputGroupDraft() {
  const [draft, setDraft] = useState('Review the outline.')
  const [saved, setSaved] = useState('')

  return (
    <div className='w-full max-w-md min-w-0 space-y-4'>
      <InputGroup>
        <InputGroupAddon align='block-start' className='border-b'>
          <InputGroupText>Local draft</InputGroupText>
        </InputGroupAddon>
        <InputGroupTextarea
          aria-label='Draft text'
          value={draft}
          onChange={(event) => {
            setDraft(event.currentTarget.value)
          }}
        />
        <InputGroupAddon align='block-end' className='border-t'>
          <InputGroupText>{draft.length} characters</InputGroupText>
          <InputGroupButton
            className='ml-auto'
            variant='outline'
            size='sm'
            disabled={draft === saved}
            onClick={() => {
              setSaved(draft)
            }}
          >
            {draft === saved ? 'Saved' : 'Save'}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <div className='flex flex-wrap items-center gap-3'>
        {(['xs', 'sm', 'icon-xs', 'icon-sm'] as const).map((size) => (
          <InputGroupButton
            key={size}
            size={size}
            aria-label={`Add line (${size})`}
            onClick={() => {
              setDraft((value) => `${value}\n• `)
            }}
          >
            <PlusIcon aria-hidden='true' data-icon={size.startsWith('icon') ? undefined : 'inline-start'} />
            {!size.startsWith('icon') && 'Add line'}
          </InputGroupButton>
        ))}
      </div>
    </div>
  )
}
