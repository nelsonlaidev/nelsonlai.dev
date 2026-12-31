import { Spinner } from '@nelsonlaidev/ui/components/spinner'

export default function LoadingStatus() {
  return (
    <div className='flex items-center gap-3'>
      <Spinner aria-hidden='true' />
      <output>Loading projects</output>
    </div>
  )
}
