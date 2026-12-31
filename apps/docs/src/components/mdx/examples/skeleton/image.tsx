import { Skeleton } from '@nelsonlaidev/ui/components/skeleton'

export default function SkeletonShapes() {
  return (
    <div aria-busy='true' className='grid w-full max-w-72 gap-3'>
      <output className='sr-only'>Loading illustration</output>
      <Skeleton className='aspect-8/5 w-full' />
      <Skeleton className='h-6 w-2/3' />
    </div>
  )
}
