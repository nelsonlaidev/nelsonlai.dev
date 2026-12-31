import { InfoPopover } from '@nelsonlaidev/ui/components/info-popover'
import { InfoIcon } from 'lucide-react'

export default function InfoPopoverPreview() {
  return (
    <div className='flex items-center gap-1 text-sm'>
      Storage usage
      <InfoPopover
        label='About storage usage'
        content='The total includes images in both drafts and published articles.'
      >
        <InfoIcon aria-hidden='true' className='m-2 size-4' />
      </InfoPopover>
    </div>
  )
}
