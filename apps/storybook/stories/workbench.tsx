import { Button } from '@nelsonlaidev/ui/components/button'
import { Label } from '@nelsonlaidev/ui/components/label'
import { Logo } from '@nelsonlaidev/ui/components/logo'
import { Slider } from '@nelsonlaidev/ui/components/slider'
import { Switch } from '@nelsonlaidev/ui/components/switch'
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
    if (step !== index) return 'bg-[#444447]'
    return accent && index === 0 ? 'bg-signal' : 'bg-[#eee]'
  }

  function reset() {
    setRunning(false)
    setStep(0)
    setTempo(108)
    setBeats(4)
    setAccent(true)
  }

  return (
    <main className='mx-auto max-w-5xl'>
      <header className='flex items-center justify-between gap-4 border-b pb-5'>
        <h1 className='text-[clamp(2.5rem,6vw,4.25rem)] leading-none font-semibold tracking-[-.065em]'>
          Detent<span className='text-signal'>.</span>
        </h1>
        <Logo aria-label='Nelson Lai' className='w-9' />
      </header>
      <div className='mt-7 grid items-center gap-7 md:grid-cols-[1.3fr_1fr] md:gap-12'>
        <section aria-label='Live meter' className='min-w-0 rounded-2xl border bg-card p-2 shadow-key'>
          <div className='rounded-xl bg-[#151516] px-6 py-5 font-mono text-[#fafafa] ring-1 ring-black/15'>
            <div className='flex justify-between text-xs text-[#b8b8b9]'>
              <span className='flex items-center gap-2'>
                <span
                  aria-hidden='true'
                  className={running ? 'size-2 rounded-full bg-signal' : 'size-2 rounded-full bg-[#8b8b90]'}
                />
                {running ? 'Running' : 'Standby'}
              </span>
              <span>{beats}/4</span>
            </div>
            <div className='flex items-baseline gap-3 py-6'>
              <span className='text-[clamp(4rem,10vw,6.5rem)] leading-none tracking-[-.08em] tabular-nums'>
                {tempo}
              </span>
              <span className='text-sm text-[#b8b8b9]'>BPM</span>
            </div>
            <div aria-hidden='true' className='relative mb-5 flex h-8 items-end justify-between'>
              {divisions.map((i) => (
                <i key={i} className={i % 10 === 0 ? 'h-5 w-px bg-[#ccc]' : 'h-2 w-px bg-[#777]'} />
              ))}
              <span
                className='absolute bottom-0 h-8 w-0.75 -translate-x-1/2 bg-signal'
                style={{ left: `${(tempo - 40) / 1.6}%` }}
              />
            </div>
            <div aria-hidden='true' className='flex gap-2'>
              {Array.from({ length: beats }, (_, index) => (
                <span key={index} className={`h-1.5 flex-1 rounded-sm ${lamp(index)}`} />
              ))}
            </div>
          </div>
          <div className='flex gap-2 pt-2'>
            <Button size='icon-lg' variant='outline' aria-label='Reset metronome' onClick={reset}>
              <RotateCcwIcon aria-hidden='true' />
            </Button>
            <Button
              size='lg'
              className='flex-1'
              onClick={() => {
                setRunning((value) => !value)
              }}
            >
              {running ? <PauseIcon aria-hidden='true' /> : <PlayIcon aria-hidden='true' />}
              {running ? 'Pause' : 'Start'}
            </Button>
          </div>
        </section>
        <section className='min-w-0 space-y-5'>
          <div>
            <h2 className='text-2xl font-semibold tracking-tight'>Visual metronome</h2>
            <p className='mt-1 text-sm text-copy'>Set a tempo and follow the beat in silence.</p>
          </div>
          <Slider label='Tempo' min={40} max={200} value={tempo} unit='BPM' onValueChange={setTempo} />
          <div className='flex flex-wrap items-center justify-between gap-3 border-t pt-5'>
            <span className='text-sm font-medium'>Beats per bar</span>
            <fieldset aria-label='Beats per bar' className='flex gap-1'>
              {[2, 3, 4, 6].map((value) => (
                <Button
                  key={value}
                  type='button'
                  variant={beats === value ? 'default' : 'ghost'}
                  size='sm'
                  aria-pressed={beats === value}
                  onClick={() => {
                    setBeats(value)
                    setStep(0)
                  }}
                >
                  {value}
                </Button>
              ))}
            </fieldset>
          </div>
          <div className='flex items-center justify-between gap-3 border-t pt-5'>
            <Label htmlFor='accent'>Accent first beat</Label>
            <Switch id='accent' checked={accent} onCheckedChange={setAccent} />
          </div>
        </section>
      </div>
    </main>
  )
}
