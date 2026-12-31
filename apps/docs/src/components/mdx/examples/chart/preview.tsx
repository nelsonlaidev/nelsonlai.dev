import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@nelsonlaidev/ui/components/chart'
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts'

const config = {
  visits: { label: 'Visits', color: 'var(--chart-1)' },
  messages: { label: 'Messages', color: 'var(--chart-2)' },
}

const data = [
  { month: 'Jan', visits: 120, messages: 24 },
  { month: 'Feb', visits: 180, messages: 38 },
  { month: 'Mar', visits: 140, messages: 19 },
]

export default function ChartPreview() {
  return (
    <ChartContainer config={config} className='min-h-48 w-full max-w-md min-w-0'>
      <BarChart data={data} accessibilityLayer aria-label='Visits and messages from January to March'>
        <CartesianGrid vertical={false} />
        <XAxis dataKey='month' tick={{ fill: 'var(--muted-foreground)' }} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey='visits' fill='var(--color-visits)' radius={4} />
        <Bar dataKey='messages' fill='var(--color-messages)' radius={4} />
      </BarChart>
    </ChartContainer>
  )
}
