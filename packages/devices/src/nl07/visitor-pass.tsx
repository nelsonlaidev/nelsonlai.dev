import { devices } from '@nelsonlaidev/devices'
import { useDeviceEntry } from '@nelsonlaidev/devices/use-device-entry'
import { Logo } from '@nelsonlaidev/ui/components/logo'
import { useRef } from 'react'

export function VisitorPass(props: {
  name: string
  label: string
  passNumber?: number | null
  children: React.ReactNode
}) {
  const { name, passNumber } = props
  const stageRef = useRef<HTMLDivElement>(null)
  useDeviceEntry(stageRef, 'pass')
  return (
    <div
      ref={stageRef}
      data-pass-stage=''
      className='@container relative isolate mx-auto grid w-full max-w-88 place-items-center px-4 pt-[1.35rem] pb-[1.6rem]'
    >
      <div
        data-pass-card=''
        className='relative flex aspect-[1.92] w-full rounded-[1.05em] border border-white bg-[linear-gradient(115deg,#f9f9f8,#e6e6e4_53%,#f5f5f3)] text-left text-[4.45cqw] leading-normal text-[#212123] shadow-[0_.09em_.03em_#aaa,0_.17em_.06em_#8a8a8a,0_.24em_.1em_#2525264a,0_1.1em_1.4em_-.48em_#1c1c1d54,0_.25em_.5em_#1111]'
      >
        <div className='pointer-events-none absolute inset-0 rounded-[inherit] bg-[repeating-radial-gradient(ellipse_80%_119%_at_103%_86%,transparent_0_.21em,#53535312_.24em_.265em,transparent_.28em_.35em)] mask-[linear-gradient(103deg,transparent_32%,black_82%)]' />
        <div className='relative flex w-[85%] flex-col justify-between px-[1.25em] py-[1.12em]'>
          <div className='flex items-center gap-[.6em] text-[.91em] font-strong tracking-subheading [&_svg]:h-[1.2em]! [&_svg]:w-[2.2em]!'>
            <Logo variant='light' /> nelsonlai.dev{' '}
            <span className='ml-auto font-mono text-[.82em]/[1.2] font-emphasis tracking-normal'>
              {devices.nl07.code}
            </span>
          </div>

          <div className='flex items-center gap-[1.1em]'>
            {props.children}

            <div className='min-w-0'>
              <small className='block font-mono text-[.82em]/[1.2] font-emphasis tracking-normal text-[#535353]'>
                {props.label}
              </small>
              <strong
                dir='auto'
                className='mt-[.13em] block truncate text-[1.55em]/[1.27] font-[620] tracking-[-.055em]'
              >
                {name}
              </strong>
            </div>
          </div>

          <div
            data-pass-serial=''
            className='flex items-center gap-[.9em] font-mono text-[.78em]/[1.2] font-emphasis tracking-normal whitespace-nowrap'
          >
            <span className='h-[1.6em] w-[40%] bg-[repeating-linear-gradient(90deg,#202020_0_1px,transparent_1px_3px,#202020_3px_5px,transparent_5px_7px,#202020_7px_8px,transparent_8px_9px,#202020_9px_12px,transparent_12px_13px,#202020_13px_14px,transparent_14px_17px)]' />
            HK · 07 · {passNumber ? String(passNumber).padStart(6, '0') : '------'}
            <span className='ml-auto size-[2em] rounded-full bg-[repeating-linear-gradient(132deg,transparent_0_1px,#fff7_1px_2px),conic-gradient(#ccfbff,#ecadce,#a598cc,#c6faed,#fbef96,#ccfbff)] shadow-[inset_0_0_0_1px_#0002] outline outline-[#fff7]' />
          </div>
        </div>
        <div className='flex w-[15%] flex-col items-center justify-between rounded-r-[1em] border-l border-dashed border-[#9c411a91] bg-[linear-gradient(130deg,#ff814b,#ff561b_68%,#fa4f0c)] py-[1em] shadow-[inset_1px_0_#ffffff75]'>
          <span className='size-[1.37em] bg-[repeating-linear-gradient(115deg,#252525_0_.13em,transparent_.13em_.31em)]' />
          <span className='font-mono text-[.82em]/[1.2] font-[580] tracking-normal [writing-mode:vertical-rl]'>
            Nelson Lai
          </span>
          <span className='h-[.48em] w-[1.72em] rounded-full bg-[#babbb9] shadow-[inset_0_.2em_.18em_#0008,0_1px_#fff6]' />
        </div>
      </div>
    </div>
  )
}
