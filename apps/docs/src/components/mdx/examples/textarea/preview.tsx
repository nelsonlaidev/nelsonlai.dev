import { Label } from '@nelsonlaidev/ui/components/label'
import { Textarea } from '@nelsonlaidev/ui/components/textarea'
import { useId, useState } from 'react'

export default function TextareaPreview() {
  const id = useId()
  const [note, setNote] = useState('')

  return (
    <div className='w-full max-w-md space-y-2'>
      <Label htmlFor={id}>Local note</Label>
      <Textarea
        id={id}
        rows={4}
        maxLength={240}
        placeholder='Write a longer note…'
        value={note}
        onChange={(event) => {
          setNote(event.currentTarget.value)
        }}
        aria-describedby={`${id}-count`}
      />
      <p id={`${id}-count`} className='text-right font-mono text-xs text-muted-foreground'>
        {240 - note.length} characters left
      </p>
    </div>
  )
}
