import { getLocale } from '@/paraglide/runtime'

type CounterProps = {
  value: number
}

export function Counter(props: CounterProps) {
  const formattedValue = new Intl.NumberFormat(getLocale()).format(props.value)

  return <span>{formattedValue}</span>
}
