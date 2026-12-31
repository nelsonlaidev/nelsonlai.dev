import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@nelsonlaidev/ui/components/chart'
import { NativeSelect } from '@nelsonlaidev/ui/components/native-select'
import { useState } from 'react'
import { Bar, BarChart, XAxis } from 'recharts'

const config = { visits: { label: 'Visits', color: 'var(--chart-1)' } }
const options = ['dot', 'line', 'dashed', 'custom', 'empty'] as const
const data = [
  { day: 'Mon', visits: 14 },
  { day: 'Tue', visits: 26 },
  { day: 'Wed', visits: 18 },
]

export default function ChartIndicators() {
  const [mode, setMode] = useState<(typeof options)[number]>('dot')

  return (
    <div className='grid w-full max-w-sm min-w-0 gap-4'>
      <NativeSelect
        aria-label='Chart example'
        value={mode}
        onChange={(event) => {
          setMode(options[event.currentTarget.selectedIndex] ?? 'dot')
        }}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </NativeSelect>
      {mode === 'empty' ? (
        <output className='grid h-48 place-items-center text-muted-foreground'>No visits recorded this week.</output>
      ) : (
        <ChartContainer config={config} className='aspect-auto h-48 min-w-0'>
          <BarChart data={data} accessibilityLayer aria-label='Visits from Monday to Wednesday'>
            <XAxis dataKey='day' tick={{ fill: 'var(--muted-foreground)' }} />
            <Bar dataKey='visits' fill='var(--color-visits)' radius={4} />
            <ChartTooltip
              active
              defaultIndex={0}
              content={
                mode === 'custom' ? (
                  <ChartTooltipContent
                    hideLabel
                    hideIndicator
                    formatter={(value) => <span>{String(value)} visits</span>}
                  />
                ) : (
                  <ChartTooltipContent indicator={mode} />
                )
              }
            />
          </BarChart>
        </ChartContainer>
      )}
    </div>
  )
}
