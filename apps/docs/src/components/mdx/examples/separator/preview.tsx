import { Separator } from '@nelsonlaidev/ui/components/separator'

export default function SeparatorPreview() {
  return (
    <div className='w-full max-w-xs space-y-3'>
      <p className='font-medium'>Project notes</p>
      <Separator />
      <div className='flex items-center gap-4 text-sm text-muted-foreground'>
        <span>3 drafts</span>
        <Separator orientation='vertical' />
        <span>8 published</span>
      </div>
    </div>
  )
}
