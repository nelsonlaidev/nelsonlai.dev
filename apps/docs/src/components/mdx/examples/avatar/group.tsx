import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from '@nelsonlaidev/ui/components/avatar'

export default function GroupedAvatars() {
  return (
    <AvatarGroup>
      <span className='sr-only'>Reviewers</span>
      {['AK', 'MH', 'JS'].map((initials) => (
        <Avatar key={initials} size='lg'>
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      ))}
      <AvatarGroupCount>
        <span aria-hidden='true'>+3</span>
        <span className='sr-only'>3 more reviewers</span>
      </AvatarGroupCount>
    </AvatarGroup>
  )
}
