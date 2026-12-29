import { cn } from '@nelsonlaidev/ui/cn'
import { MinusIcon, PlusIcon } from 'lucide-react'
import { useLayoutEffect, useState } from 'react'

import { m } from '@/paraglide/messages'

const defaults = { size: 18, width: 45 }
let unsaved: typeof defaults | undefined
const minimumSize = 16
const maximumSize = 22
export const wideReadingWidth = 51
const widths = [39, defaults.width, wideReadingWidth]
export const readingPreferencesKey = 'nl.reader'

export function useReadingPreferences() {
  const [settings, setSettings] = useState<typeof defaults | null>(null)

  useLayoutEffect(() => {
    function read(event?: StorageEvent) {
      if (event && event.key !== null && event.key !== readingPreferencesKey) return

      if (event) unsaved = undefined
      if (unsaved) {
        setSettings(unsaved)
        return
      }
      try {
        const value = JSON.parse(localStorage.getItem(readingPreferencesKey) ?? 'null') as typeof defaults | null

        if (
          value &&
          Number.isInteger(value.size) &&
          value.size >= minimumSize &&
          value.size <= maximumSize &&
          widths.includes(value.width)
        ) {
          setSettings(value)
        } else {
          setSettings(defaults)
        }
      } catch {
        setSettings(defaults)
      }
    }

    function sync(event: Event) {
      if (event instanceof CustomEvent) setSettings(event.detail as typeof defaults)
    }

    // Read before the first hydrated paint so a stored text size does not shift the article.
    // oxlint-disable-next-line @eslint-react/set-state-in-effect
    read()

    globalThis.addEventListener('storage', read)
    globalThis.addEventListener(readingPreferencesKey, sync)

    return () => {
      globalThis.removeEventListener('storage', read)
      globalThis.removeEventListener(readingPreferencesKey, sync)
    }
  }, [])

  return { ...(settings ?? defaults), ready: settings !== null }
}

function save(settings: typeof defaults) {
  try {
    localStorage.setItem(readingPreferencesKey, JSON.stringify(settings))
    unsaved = undefined
  } catch {
    // Keep newly mounted controls in sync when storage is blocked.
    unsaved = settings
  }

  globalThis.dispatchEvent(new CustomEvent(readingPreferencesKey, { detail: settings }))
}

export function ReadingPreferences(props: { sample?: string }) {
  const { sample } = props
  const { size, width } = useReadingPreferences()
  const labels = [m.blog_narrow(), m.blog_standard(), m.blog_wide()]

  function changeSize(next: number, trigger: HTMLButtonElement) {
    if (next === minimumSize || next === maximumSize) {
      const opposite = trigger.parentElement?.querySelectorAll('button')[next === minimumSize ? 1 : 0]
      opposite?.focus({ preventScroll: true })
    }

    save({ size: next, width })
  }

  return (
    <div
      className={
        sample
          ? '[&_button:disabled]:cursor-default [&_button:disabled]:opacity-43'
          : '[&_button]:min-h-10 [&_button]:rounded-lg [&_button:disabled]:opacity-30'
      }
    >
      {sample && (
        <>
          <h3 className='mb-[.86rem] text-[1.14rem] font-[565] tracking-[-.032em]'>{m.blog_preferences()}</h3>
          <div className='mb-[1.3rem] grid min-h-[8.15rem] place-items-center rounded-[10px] bg-muted p-4'>
            <p
              className='leading-compact tracking-label text-pretty'
              style={{ fontSize: size, width: `${(width / wideReadingWidth) * 100}%` }}
            >
              {sample}
            </p>
          </div>
        </>
      )}

      <div
        className={cn(
          'flex items-center justify-between gap-[.8rem]',
          sample
            ? 'min-h-[4.14rem] border-t text-[.96rem] font-[490]'
            : 'flex-wrap min-[801px]:border-b min-[801px]:pb-5',
        )}
      >
        <span className='mr-auto min-w-0'>{m.blog_text_size()}</span>
        <div
          className={cn(
            'flex items-center bg-muted p-0.75',
            sample
              ? 'gap-0.5 rounded-control border border-rim [&_button]:rounded-[6px] [&_button]:bg-panel [&_button]:px-[.78rem] [&_button]:py-[.38rem] [&_button]:text-[1.12rem]/[1.25] [&_button]:shadow-[0_1px_3px_#0002]'
              : 'rounded-[10px] [&_button]:grid [&_button]:min-w-[2.55rem] [&_button]:place-items-center max-[801px]:[&_button]:size-11 [&_button:enabled]:bg-panel [&_button:enabled]:shadow-sm',
          )}
        >
          <button
            type='button'
            aria-label={`${m.blog_text_size()} −`}
            disabled={size <= minimumSize}
            onClick={(event) => {
              changeSize(size - 1, event.currentTarget)
            }}
          >
            {sample ? '−' : <MinusIcon aria-hidden='true' className='size-4' />}
          </button>
          <output
            className={cn(
              'w-16 text-center font-mono',
              sample ? 'text-[.92rem]/[normal] font-book max-[371px]:w-12' : 'text-body font-emphasis',
            )}
          >
            {size}px
          </output>
          <button
            type='button'
            aria-label={`${m.blog_text_size()} +`}
            disabled={size >= maximumSize}
            onClick={(event) => {
              changeSize(size + 1, event.currentTarget)
            }}
          >
            {sample ? '+' : <PlusIcon aria-hidden='true' className='size-4' />}
          </button>
        </div>
      </div>

      <fieldset aria-label={m.blog_column_width()} className={cn(!sample && 'max-[801px]:hidden')}>
        <div
          className={cn(
            sample
              ? 'flex min-h-[4.14rem] items-center justify-between gap-[.8rem] border-t text-[.96rem] font-[490] max-[801px]:flex-wrap max-[801px]:py-[.65rem]'
              : 'mt-[1.2rem] max-[801px]:hidden',
          )}
        >
          <span className='min-w-0'>{m.blog_column_width()}</span>
          <div
            className={cn(
              'bg-muted p-0.75',
              sample
                ? 'flex items-center gap-0.5 rounded-control border border-rim'
                : 'mt-[.7rem] grid grid-cols-3 rounded-[10px]',
            )}
          >
            {widths.map((value, i) => (
              <button
                type='button'
                key={value}
                className={cn(
                  'min-w-0 wrap-anywhere aria-pressed:bg-panel',
                  sample
                    ? 'rounded-[6px] px-[.78rem] py-[.38rem] text-[.88rem] text-copy aria-pressed:text-foreground aria-pressed:shadow-[0_1px_3px_#0002] max-[801px]:px-[.6rem] max-[801px]:py-2 max-[371px]:px-[.38rem]'
                    : 'text-[.92rem] aria-pressed:shadow-sm',
                )}
                aria-pressed={width === value}
                onClick={() => {
                  save({ width: value, size })
                }}
              >
                {labels[i]}
              </button>
            ))}
          </div>
        </div>
      </fieldset>
      <button
        type='button'
        className={cn(
          sample
            ? 'py-[.52rem] text-compact underline decoration-edge underline-offset-4'
            : 'mt-5 min-h-0! text-detail text-copy underline underline-offset-4 max-[801px]:min-h-11!',
          !sample && 'max-[801px]:mt-[.65rem]',
        )}
        onClick={() => {
          save(defaults)
        }}
      >
        {m.common_reset()}
      </button>
    </div>
  )
}
