import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@detent/ui/components/chart'
import { css } from '@detent/ui/css'
import { token } from '@detent/ui/tokens'
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component: 'Compare the data series with labels and numeric tooltips. Check resizing and the empty dataset.',
      },
    },
  },
  title: 'Data/Chart',
})

const config = {
  visits: { label: 'Visits', color: token.var('colors.chart-1') },
  messages: { label: 'Messages', color: token.var('colors.chart-2') },
}

const data = [
  { month: 'Jan', visits: 120, messages: 24 },
  { month: 'Feb', visits: 180, messages: 38 },
  { month: 'Mar', visits: 140, messages: 19 },
]

export const Responsive = meta.story({
  render: () => (
    <ChartContainer
      config={config}
      className={css({ maxWidth: '2xl' })}
      aria-label='Visits and messages from January to March'
    >
      <BarChart data={data} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey='month' />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey='visits' fill='var(--color-visits)' radius={4} />
        <Bar dataKey='messages' fill='var(--color-messages)' radius={4} />
      </BarChart>
    </ChartContainer>
  ),
})

export const TooltipIndicators = meta.story({
  render: () => (
    <div className={css({ display: 'grid', gap: '4', sm: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' } })}>
      {(['dot', 'line', 'dashed'] as const).map((indicator) => (
        <ChartContainer key={indicator} config={config}>
          <BarChart data={data} accessibilityLayer>
            <XAxis dataKey='month' />
            <Bar dataKey='visits' fill='var(--color-visits)' />
            <ChartTooltip active defaultIndex={0} content={<ChartTooltipContent indicator={indicator} />} />
          </BarChart>
        </ChartContainer>
      ))}
    </div>
  ),
})

export const FormattingAndHiddenLabels = meta.story({
  render: () => (
    <ChartContainer
      config={config}
      className={css({ maxWidth: 'xl' })}
      aria-label='Visits with a custom tooltip formatter'
    >
      <BarChart data={data} accessibilityLayer>
        <XAxis dataKey='month' />
        <Bar dataKey='visits' fill='var(--color-visits)' />
        <ChartTooltip
          active
          defaultIndex={0}
          content={
            <ChartTooltipContent hideLabel hideIndicator formatter={(value) => <span>{String(value)} visits</span>} />
          }
        />
        <ChartLegend content={<ChartLegendContent hideIcon position='top' />} />
      </BarChart>
    </ChartContainer>
  ),
})

export const EmptyData = meta.story({
  render: () => (
    <div className={css({ maxWidth: 'xl', '& > :where(:not(:last-child))': { marginBlockEnd: '3' } })}>
      <ChartContainer config={config} aria-label='Empty visits chart'>
        <BarChart data={[]} accessibilityLayer>
          <XAxis dataKey='month' />
          <Bar dataKey='visits' fill='var(--color-visits)' />
        </BarChart>
      </ChartContainer>
      <p className={css({ color: 'muted-foreground', fontSize: 'sm', lineHeight: 'sm' })}>
        No data for this period. Empty-state copy is supplied by the caller.
      </p>
    </div>
  ),
})
