import { Button } from '@detent/ui/components/button'
import { Label } from '@detent/ui/components/label'
import { Logo } from '@detent/ui/components/logo'
import { Slider } from '@detent/ui/components/slider'
import { Switch } from '@detent/ui/components/switch'
import { Tabs, TabsList, TabsTrigger } from '@detent/ui/components/tabs'
import { css, cx } from '@detent/ui/css'
import { PauseIcon, PlayIcon, RotateCcwIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

const divisions = Array.from({ length: 81 }, (_, i) => i)

export function WorkbenchPanel() {
  const [tempo, setTempo] = useState(108)
  const [beats, setBeats] = useState(4)
  const [step, setStep] = useState(0)
  const [running, setRunning] = useState(false)
  const [accent, setAccent] = useState(true)

  useEffect(() => {
    if (!running) return
    const timer = globalThis.setInterval(() => {
      setStep((value) => (value + 1) % beats)
    }, 60_000 / tempo)
    return () => {
      globalThis.clearInterval(timer)
    }
  }, [running, beats, tempo])

  function lamp(index: number) {
    if (step !== index) return css({ backgroundColor: 'workbench.step' })
    return accent && index === 0 ? css({ backgroundColor: 'signal' }) : css({ backgroundColor: 'neutral.pearl' })
  }

  function reset() {
    setRunning(false)
    setStep(0)
    setTempo(108)
    setBeats(4)
    setAccent(true)
  }

  return (
    <main className={css({ maxWidth: '5xl', marginInline: 'auto' })}>
      <header
        className={css({
          display: 'flex',
          gap: '4',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottomWidth: '1px',
          paddingBottom: '5',
        })}
      >
        <h1
          className={css({
            fontSize: '[clamp(2.5rem, 6vw, 4.25rem)]',
            fontWeight: 'semibold',
            letterSpacing: '[-.065em]',
            lineHeight: 'none',
          })}
        >
          Detent<span className={css({ color: 'signal' })}>.</span>
        </h1>
        <Logo aria-label='Nelson Lai' className={css({ width: '9' })} />
      </header>
      <div
        className={css({
          display: 'grid',
          gap: '7',
          alignItems: 'center',
          marginTop: '7',
          md: { gap: '12', gridTemplateColumns: '1.3fr 1fr' },
        })}
      >
        <section
          aria-label='Live meter'
          className={css({
            borderRadius: '2xl',
            borderWidth: '1px',
            minWidth: '0',
            padding: '2',
            backgroundColor: 'card',
            boxShadow: 'key',
          })}
        >
          <div
            className={css({
              borderRadius: 'xl',
              paddingInline: '6',
              paddingBlock: '5',
              color: 'workbench.digits',
              fontFamily: 'mono',
              backgroundColor: 'workbench.display',
              boxShadow: '[0 0 0 1px color-mix(in oklab, #000 15%, transparent)]',
            })}
          >
            <div
              className={css({
                display: 'flex',
                justifyContent: 'space-between',
                color: 'workbench.label',
                fontSize: 'xs',
                lineHeight: 'xs',
              })}
            >
              <span className={css({ display: 'flex', gap: '2', alignItems: 'center' })}>
                <span
                  aria-hidden='true'
                  className={
                    running
                      ? css({ borderRadius: 'full', boxSize: '2', backgroundColor: 'signal' })
                      : css({ borderRadius: 'full', boxSize: '2', backgroundColor: 'workbench.indicator' })
                  }
                />
                {running ? 'Running' : 'Standby'}
              </span>
              <span>{beats}/4</span>
            </div>
            <div className={css({ display: 'flex', gap: '3', alignItems: 'baseline', paddingBlock: '6' })}>
              <span
                className={css({
                  fontSize: '[clamp(4rem, 10vw, 6.5rem)]',
                  fontVariantNumeric: 'tabular-nums',
                  letterSpacing: '[-.08em]',
                  lineHeight: 'none',
                })}
              >
                {tempo}
              </span>
              <span className={css({ color: 'workbench.label', fontSize: 'sm', lineHeight: 'sm' })}>BPM</span>
            </div>
            <div
              aria-hidden='true'
              className={css({
                display: 'flex',
                position: 'relative',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                height: '8',
                marginBottom: '5',
              })}
            >
              {divisions.map((i) => (
                <i
                  key={i}
                  className={
                    i % 10 === 0
                      ? css({ width: 'px', height: '5', backgroundColor: 'neutral.silver' })
                      : css({ width: 'px', height: '2', backgroundColor: 'neutral.gray' })
                  }
                />
              ))}
              <span
                className={css({
                  position: 'absolute',
                  bottom: '0',
                  translate: '[-50% 0]',
                  width: '0.75',
                  height: '8',
                  backgroundColor: 'signal',
                })}
                style={{ left: `${(tempo - 40) / 1.6}%` }}
              />
            </div>
            <div aria-hidden='true' className={css({ display: 'flex', gap: '2' })}>
              {Array.from({ length: beats }, (_, index) => (
                <span key={index} className={cx(css({ flex: '1', borderRadius: 'sm', height: '1.5' }), lamp(index))} />
              ))}
            </div>
          </div>
          <div className={css({ display: 'flex', gap: '2', paddingTop: '2' })}>
            <Button size='icon-lg' variant='outline' aria-label='Reset metronome' onClick={reset}>
              <RotateCcwIcon aria-hidden='true' />
            </Button>
            <Button
              size='lg'
              className={css({ flex: '1' })}
              onClick={() => {
                setRunning((value) => !value)
              }}
            >
              {running ? <PauseIcon aria-hidden='true' /> : <PlayIcon aria-hidden='true' />}
              {running ? 'Pause' : 'Start'}
            </Button>
          </div>
        </section>
        <section className={css({ minWidth: '0', '& > :where(:not(:last-child))': { marginBlockEnd: '5' } })}>
          <div>
            <h2 className={css({ fontSize: '2xl', fontWeight: 'semibold', letterSpacing: 'tight', lineHeight: '2xl' })}>
              Visual metronome
            </h2>
            <p className={css({ marginTop: '1', color: 'copy', fontSize: 'sm', lineHeight: 'sm' })}>
              Set a tempo and follow the beat in silence.
            </p>
          </div>
          <Slider label='Tempo' min={40} max={200} value={tempo} unit='BPM' onValueChange={setTempo} />
          <div
            className={css({
              display: 'flex',
              gap: '3',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTopWidth: '1px',
              paddingTop: '5',
              flexWrap: 'wrap',
            })}
          >
            <span className={css({ fontSize: 'sm', fontWeight: 'medium', lineHeight: 'sm' })}>Beats per bar</span>
            <Tabs
              value={beats}
              onValueChange={(value) => {
                setBeats(Number(value))
                setStep(0)
              }}
            >
              <TabsList aria-label='Beats per bar'>
                {[2, 3, 4, 6].map((value) => (
                  <TabsTrigger key={value} value={value}>
                    {value}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          <div
            className={css({
              display: 'flex',
              gap: '3',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTopWidth: '1px',
              paddingTop: '5',
            })}
          >
            <Label htmlFor='accent'>Accent first beat</Label>
            <Switch id='accent' checked={accent} onCheckedChange={setAccent} />
          </div>
        </section>
      </div>
    </main>
  )
}
