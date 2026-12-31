import { Spinner } from '@nelsonlaidev/ui/components/spinner'

export default function SpinnerPreview() {
  return (
    <div className='flex flex-wrap items-center justify-center gap-6'>
      <Spinner />
      <Spinner aria-label='Saving' className='size-5' />
      <Spinner aria-label='Loading files' className='size-6' />
      <Spinner aria-label='Preparing preview' className='size-8' />
    </div>
  )
}
