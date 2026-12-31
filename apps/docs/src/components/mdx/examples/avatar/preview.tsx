import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '@nelsonlaidev/ui/components/avatar'
import { CheckIcon } from 'lucide-react'

export default function AvatarPreview() {
  return (
    <div className='flex flex-wrap items-center justify-center gap-6'>
      {(['sm', 'default', 'lg'] as const).map((size) => (
        <Avatar key={size} size={size}>
          <AvatarImage src='/dial.svg' alt='Field Studio' />
          <AvatarFallback>FS</AvatarFallback>
          <AvatarBadge>
            <CheckIcon aria-hidden='true' />
            <span className='sr-only'>Verified</span>
          </AvatarBadge>
        </Avatar>
      ))}
      <Avatar>
        <AvatarFallback>AK</AvatarFallback>
      </Avatar>
    </div>
  )
}
