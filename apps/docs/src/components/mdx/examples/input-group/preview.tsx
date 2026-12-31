import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from '@nelsonlaidev/ui/components/input-group'
import { SearchIcon } from 'lucide-react'
import { useState } from 'react'

const names = ['Button', 'Dialog', 'Input', 'Input group', 'Select']

export default function InputGroupPreview() {
  const [query, setQuery] = useState('')
  const matches = names.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <div className='w-full max-w-sm min-w-0 space-y-3'>
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon aria-hidden='true' />
        </InputGroupAddon>
        <InputGroupInput
          aria-label='Search components'
          placeholder='Find a component'
          value={query}
          onChange={(event) => {
            setQuery(event.currentTarget.value)
          }}
        />
        <InputGroupAddon align='inline-end'>
          <InputGroupText>{matches.length}</InputGroupText>
          <InputGroupButton
            disabled={!query}
            onClick={() => {
              setQuery('')
            }}
          >
            Clear
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <output className='block text-sm text-muted-foreground'>{matches.join(', ') || 'No matches'}</output>
    </div>
  )
}
