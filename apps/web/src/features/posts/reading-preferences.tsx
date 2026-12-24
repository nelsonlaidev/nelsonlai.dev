import { css } from '@detent/ui/css'
import { MinusIcon, PlusIcon } from 'lucide-react'
import { useLayoutEffect, useState } from 'react'

import { m } from '@/paraglide/messages'

const defaults = { size: 18, width: 45 }
const widths = [39, 45, 51]
const key = 'nl.reader'

export function useReadingPreferences() {
  const [settings, setSettings] = useState<typeof defaults | null>(null)

  useLayoutEffect(() => {
    function read(event?: StorageEvent) {
      if (event && event.key !== null && event.key !== key) return

      try {
        const value = JSON.parse(localStorage.getItem(key) ?? 'null') as typeof defaults | null

        if (
          value &&
          Number.isInteger(value.size) &&
          value.size >= 16 &&
          value.size <= 22 &&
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
    globalThis.addEventListener(key, sync)

    return () => {
      globalThis.removeEventListener('storage', read)
      globalThis.removeEventListener(key, sync)
    }
  }, [])

  return { ...(settings ?? defaults), ready: settings !== null }
}

function save(settings: typeof defaults) {
  try {
    localStorage.setItem(key, JSON.stringify(settings))
  } catch {
    // Apply the choice to this page even when storage is disabled.
  }

  globalThis.dispatchEvent(new CustomEvent(key, { detail: settings }))
}

export function ReadingPreferences(props: { sample?: string }) {
  const { sample } = props
  const { size, width } = useReadingPreferences()
  const labels = [m.blog_narrow(), m.blog_standard(), m.blog_wide()]

  function changeSize(next: number, trigger: HTMLButtonElement) {
    if (next === 16 || next === 22) {
      const opposite = trigger.parentElement?.querySelectorAll('button')[next === 16 ? 1 : 0]
      opposite?.focus({ preventScroll: true })
    }

    save({ size: next, width })
  }

  return (
    <div
      className={
        sample
          ? css({ '& button:disabled': { cursor: 'default', opacity: 0.43 } })
          : css({
              _lowSpecificity: { '& button': { borderRadius: 'lg', minHeight: '10' } },
              '& button:disabled': { opacity: 0.3 },
            })
      }
    >
      {sample && (
        <>
          <h3
            className={css({
              marginBottom: '[.86rem]',
              fontSize: '[1.14rem]',
              fontWeight: '[565]',
              letterSpacing: '[-.032em]',
            })}
          >
            {m.blog_preferences()}
          </h3>
          <div
            className={css({
              display: 'grid',
              borderRadius: '[10px]',
              minHeight: '[8.15rem]',
              marginBottom: '[1.3rem]',
              padding: '4',
              backgroundColor: 'muted',
              placeItems: 'center',
            })}
          >
            <p
              className={css({ textWrap: 'pretty', letterSpacing: 'label', lineHeight: 'compact' })}
              style={{ fontSize: size, width: `${(width / 51) * 100}%` }}
            >
              {sample}
            </p>
          </div>
        </>
      )}

      <div
        className={css(
          { display: 'flex', gap: '[.8rem]', alignItems: 'center', justifyContent: 'space-between' },
          sample
            ? { borderTopWidth: '1px', minHeight: '[4.14rem]', fontSize: '[.96rem]', fontWeight: '[490]' }
            : { flexWrap: 'wrap', _desktop: { borderBottomWidth: '1px', paddingBottom: '5' } },
        )}
      >
        <span className={css({ minWidth: '0', marginRight: 'auto' })}>{m.blog_text_size()}</span>
        <div
          className={css(
            { display: 'flex', alignItems: 'center', padding: '0.75', backgroundColor: 'muted' },
            sample
              ? {
                  gap: '0.5',
                  borderColor: 'var(--rim)',
                  borderRadius: 'control',
                  borderWidth: '1px',
                  '& button': {
                    borderRadius: '[6px]',
                    paddingInline: '[.78rem]',
                    paddingBlock: '[.38rem]',
                    fontSize: '[1.12rem]',
                    lineHeight: '[1.25]',
                    backgroundColor: 'panel',
                    boxShadow: '[0 1px 3px #0002]',
                  },
                }
              : {
                  borderRadius: '[10px]',
                  '& button': { display: 'grid', minWidth: '[2.55rem]', placeItems: 'center' },
                  _mobile: { '& button': { boxSize: '11' } },
                  '& button:enabled': {
                    backgroundColor: 'panel',
                    boxShadow: '[0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)]',
                  },
                },
          )}
        >
          <button
            type='button'
            aria-label={`${m.blog_text_size()} −`}
            disabled={size <= 16}
            onClick={(event) => {
              changeSize(size - 1, event.currentTarget)
            }}
          >
            {sample ? '−' : <MinusIcon aria-hidden='true' className={css({ boxSize: '4' })} />}
          </button>
          <output
            className={css(
              { width: '16', fontFamily: 'mono', textAlign: 'center' },
              sample
                ? {
                    fontSize: '[.92rem]',
                    fontWeight: 'book',
                    lineHeight: 'normal',
                    '@media (width < 371px)': { width: '12' },
                  }
                : { fontSize: '[.95rem]', fontWeight: 'emphasis' },
            )}
          >
            {size}px
          </output>
          <button
            type='button'
            aria-label={`${m.blog_text_size()} +`}
            disabled={size >= 22}
            onClick={(event) => {
              changeSize(size + 1, event.currentTarget)
            }}
          >
            {sample ? '+' : <PlusIcon aria-hidden='true' className={css({ boxSize: '4' })} />}
          </button>
        </div>
      </div>

      <fieldset
        aria-label={m.blog_column_width()}
        className={sample ? undefined : css({ _mobile: { display: 'none' } })}
      >
        <div
          className={
            sample
              ? css({
                  display: 'flex',
                  gap: '[.8rem]',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTopWidth: '1px',
                  minHeight: '[4.14rem]',
                  fontSize: '[.96rem]',
                  fontWeight: '[490]',
                  _mobile: { paddingBlock: '[.65rem]', flexWrap: 'wrap' },
                })
              : css({ marginTop: '[1.2rem]', _mobile: { display: 'none' } })
          }
        >
          <span className={css({ minWidth: '0' })}>{m.blog_column_width()}</span>
          <div
            className={css(
              { padding: '0.75', backgroundColor: 'muted' },
              sample
                ? {
                    display: 'flex',
                    gap: '0.5',
                    alignItems: 'center',
                    borderColor: 'var(--rim)',
                    borderRadius: 'control',
                    borderWidth: '1px',
                  }
                : {
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                    borderRadius: '[10px]',
                    marginTop: '[.7rem]',
                  },
            )}
          >
            {widths.map((value, i) => (
              <button
                type='button'
                key={value}
                className={css(
                  { minWidth: '0', overflowWrap: 'anywhere', _pressed: { backgroundColor: 'panel' } },
                  sample
                    ? {
                        borderRadius: '[6px]',
                        paddingInline: '[.78rem]',
                        paddingBlock: '[.38rem]',
                        color: 'copy',
                        fontSize: '[.88rem]',
                        _pressed: { color: 'foreground', boxShadow: '[0 1px 3px #0002]' },
                        _mobile: { paddingInline: '[.6rem]', paddingBlock: '2' },
                        '@media (width < 371px)': { paddingInline: '[.38rem]' },
                      }
                    : {
                        fontSize: '[.92rem]',
                        _pressed: { boxShadow: '[0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)]' },
                      },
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
        className={css(
          sample
            ? {
                paddingBlock: '[.52rem]',
                fontSize: '[.94rem]',
                textDecorationColor: 'var(--edge)',
                textUnderlineOffset: '4px',
                textDecorationLine: 'underline',
              }
            : {
                minHeight: '0',
                marginTop: '5',
                color: 'copy',
                fontSize: '[.9rem]',
                textUnderlineOffset: '4px',
                textDecorationLine: 'underline',
                _mobile: { minHeight: '11' },
              },
          !sample && { _mobile: { marginTop: '[.65rem]' } },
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
