import { ExternalLink, ExternalLinkArrow } from '@nelsonlaidev/ui/components/external-link'

export default function ExternalLinkPreview() {
  return (
    <div className='flex flex-wrap justify-center gap-6'>
      <ExternalLink href='/dial.svg' rel='noreferrer' className='inline-flex items-center gap-1 underline'>
        Open dial in a new tab
        <ExternalLinkArrow className='size-4' />
      </ExternalLink>
      <ExternalLink href='/dial.svg' target='_self' className='underline'>
        View dial here
      </ExternalLink>
    </div>
  )
}
