import { Badge } from '@nelsonlaidev/ui/components/badge'
import { CheckIcon } from 'lucide-react'

export default function BadgePreview() {
  return (
    <div className='flex flex-wrap justify-center gap-3'>
      <Badge variant='neutral'>Draft</Badge>
      <Badge variant='info'>In review</Badge>
      <Badge variant='success'>
        <CheckIcon aria-hidden='true' data-icon='inline-start' />
        Published
      </Badge>
      <Badge variant='warning'>Needs edits</Badge>
      <Badge variant='danger'>Failed</Badge>
    </div>
  )
}
