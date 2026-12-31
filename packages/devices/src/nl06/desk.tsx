import type { deskTargetsFor } from './targets'

import { devices } from '@nelsonlaidev/devices'
import projection from '@nelsonlaidev/devices/projections/nl06.json'
import { useDeviceEntry } from '@nelsonlaidev/devices/use-device-entry'
import { cn } from '@nelsonlaidev/ui/cn'

const [width = 1, height = 1] = projection.size
export function Desk(props: {
  stageRef: React.RefObject<HTMLFieldSetElement | null>
  infoStage: string
  night: boolean
  manual?: boolean
  markers: boolean
  active?: string
  selected?: string
  deskTargets: ReturnType<typeof deskTargetsFor>
  deskButtonProps: (id: string, source: 'shape' | 'pin') => React.ButtonHTMLAttributes<HTMLButtonElement>
  contentImages: Record<string, string | undefined>
}) {
  const { stageRef, infoStage, night, manual, markers, active, selected, deskTargets, deskButtonProps, contentImages } =
    props
  useDeviceEntry(stageRef, 'desk')
  const activeTarget = deskTargets.find(({ item }) => item.id === active)
  return (
    <fieldset
      ref={stageRef}
      id='nl06'
      aria-label={devices.nl06.code}
      className={cn(
        infoStage,
        'group @container sticky! top-[calc(var(--bar)+1.8rem)] mt-[1.4%] ml-[-3%] w-[106%] select-none before:inset-y-[-1%] before:-z-2 after:pointer-events-none after:absolute after:inset-[64%_6%_9%_10%] after:-z-1 after:transform-[skewY(-10deg)_skewX(18deg)] after:rounded-[14%] after:bg-[#1b15144d] after:blur-[22px] max-[1101px]:mt-[6%] max-[801px]:relative! max-[801px]:top-0 max-[801px]:mt-0 max-[801px]:mb-[1.45rem] [@media(height<=540px)]:relative! [@media(height<=540px)]:top-0',
      )}
    >
      <img
        src={devices.nl06.src}
        srcSet={contentImages[devices.nl06.src]}
        sizes='(width < 801px) 95vw, (width < 1400px) 46vw, 610px'
        alt=''
        data-visible={!night}
        className={cn(
          'pointer-events-none w-full drop-shadow-[0_8px_6px_#0f06041a]',
          manual !== undefined && 'motion-safe:transition-opacity motion-safe:duration-420 motion-safe:ease-[ease]',
          night && 'opacity-0',
        )}
        width={width}
        height={height}
        draggable={false}
        fetchPriority='high'
      />
      <img
        src={devices.nl06.dark}
        srcSet={contentImages[devices.nl06.dark]}
        sizes='(width < 801px) 95vw, (width < 1400px) 46vw, 610px'
        data-visible={night}
        alt=''
        className={cn(
          'pointer-events-none absolute inset-0 w-full drop-shadow-[0_8px_6px_#0f06041a]',
          manual !== undefined && 'motion-safe:transition-opacity motion-safe:duration-420 motion-safe:ease-[ease]',
          !night && 'opacity-0',
        )}
        width={width}
        height={height}
        draggable={false}
      />
      {deskTargets.map(({ item, clipPath }) => (
        <button
          type='button'
          aria-hidden='true'
          tabIndex={-1}
          key={item.id}
          style={{ clipPath }}
          className='absolute inset-0'
          {...deskButtonProps(item.id, 'shape')}
        />
      ))}
      {deskTargets.map(({ item, position }) => (
        <button
          key={item.id}
          data-pin={item.id}
          type='button'
          className='absolute grid size-9 -translate-1/2 place-items-center rounded-full focus-visible:**:opacity-100 max-[801px]:size-[clamp(26px,8.5vw,36px)]'
          style={position}
          aria-label={item.name}
          aria-pressed={item.id === selected}
          {...deskButtonProps(item.id, 'pin')}
        >
          <span
            className={cn(
              'pointer-events-none size-3.25 rounded-full border-[2.5px] border-white bg-orange shadow-[0_1px_5px_#0007,0_0_0_5px_#ffffff30] motion-safe:transition-[scale,box-shadow] motion-safe:duration-180 motion-safe:ease-[ease] max-[801px]:size-2.75 max-[801px]:border-2',
              active !== item.id && 'max-[801px]:shadow-[0_1px_3px_#0006,0_0_0_3px_#ffffff30]',
              active === item.id
                ? 'scale-[1.28] shadow-[0_0_0_4px_#ff531f66,0_0_0_9px_#ff5e243b,0_1px_6px_#0006]'
                : !markers && 'opacity-0 group-hover:opacity-100',
            )}
          />
        </button>
      ))}
      {activeTarget && (
        <span
          key={activeTarget.item.id}
          aria-hidden='true'
          style={{ ...activeTarget.position, transform: activeTarget.labelTransform }}
          className='pointer-events-none absolute -translate-y-[calc(100%+1.55rem)] rounded-[7px] bg-[#191919] px-[.74rem] py-[.43rem] text-detail font-[510] tracking-[-.01em] whitespace-nowrap text-white shadow-[0_4px_14px_#0002] motion-safe:transition-[margin-top,opacity] motion-safe:duration-(--small) motion-safe:ease-(--motion-out) max-[561px]:text-[.83rem] starting:motion-safe:mt-0.75 starting:motion-safe:opacity-0'
        >
          {activeTarget.item.name}
        </span>
      )}
    </fieldset>
  )
}
