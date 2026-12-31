import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from '@nelsonlaidev/ui/components/input-group'
import { SearchIcon } from 'lucide-react'
import { useId, useState } from 'react'

export default function InputGroupStates() {
  const id = useId()
  const [host, setHost] = useState('')
  const [status, setStatus] = useState('')
  const invalid = !host.trim()

  return (
    <div className='w-full max-w-sm min-w-0 space-y-4'>
      <InputGroup>
        <InputGroupInput aria-label='Search unavailable' disabled placeholder='Search unavailable' />
        <InputGroupAddon>
          <SearchIcon aria-hidden='true' />
        </InputGroupAddon>
      </InputGroup>
      <div className='space-y-2'>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            aria-label='Website address'
            aria-invalid={invalid}
            aria-describedby={id}
            placeholder='example.com'
            value={host}
            onChange={(event) => {
              setHost(event.currentTarget.value)
              setStatus('')
            }}
          />
          <InputGroupAddon align='inline-end'>
            <InputGroupButton
              disabled={invalid}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(`https://${host.trim()}`)
                  setStatus('Copied')
                } catch {
                  setStatus('Select the address and copy it manually.')
                }
              }}
            >
              Copy
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <output id={id} className='block min-h-5 text-sm text-copy'>
          {invalid ? <span className='text-destructive'>Enter an address.</span> : status}
        </output>
      </div>
    </div>
  )
}
