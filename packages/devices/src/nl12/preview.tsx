import { devices } from '../devices'

export function SignalMonitorPreview() {
  return (
    <div className='relative w-[58%] drop-shadow-[0_8px_7px_#0003]'>
      <img src={devices.nl12.src} loading='lazy' alt='' className='w-full' width={160} height={136} />
      <svg viewBox='0 0 1360 1152' className='absolute inset-0 size-full fill-none' strokeLinejoin='round'>
        <path
          stroke='#ff7236'
          strokeWidth='21'
          d='M160 492l100-40 60 24 87-178 78 229 78-88 80 15 104-210 93 224 75-62 55 60 106-105 125 42'
        />
        <path stroke='#181818' strokeWidth='23' d='M883 877l-45 45 45 45m230-90 45 45-45 45' />
      </svg>
    </div>
  )
}
