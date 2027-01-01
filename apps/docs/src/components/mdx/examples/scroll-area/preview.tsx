import { ScrollArea } from '@nelsonlaidev/ui/components/scroll-area'

export default function ScrollAreaPreview() {
  return (
    <ScrollArea
      render={<section />}
      aria-label='Export history'
      className='h-56 w-full max-w-md rounded-lg border bg-panel'
    >
      <div className='w-xl divide-y px-5'>
        {Array.from({ length: 12 }, (_, index) => (
          <div key={index} className='flex items-center justify-between py-3 font-mono text-xs'>
            <span>dial-study-{String(index + 1).padStart(2, '0')}.svg</span>
            <span className='text-muted-foreground'>640 × 400</span>
            <span>Export complete</span>
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}
