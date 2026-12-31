import { Badge } from '@nelsonlaidev/ui/components/badge'

export default function BadgeVariants() {
  return (
    <div className='flex flex-wrap items-center justify-center gap-3'>
      <Badge>Featured</Badge>
      <Badge variant='secondary'>Design</Badge>
      <Badge variant='outline'>Public</Badge>
      <Badge variant='ghost'>Archived</Badge>
      <Badge variant='destructive' aria-invalid='true'>
        Invalid
      </Badge>
      <Badge variant='link' render={<a href='/dial.svg' />}>
        View dial
      </Badge>
    </div>
  )
}
