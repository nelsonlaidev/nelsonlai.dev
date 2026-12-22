import { useFormattedDate } from '@/hooks/use-formatted-date'

type FormattedDateCellProps = {
  date: Date
}

export function FormattedDateCell(props: FormattedDateCellProps) {
  const { date } = props
  const formattedDate = useFormattedDate(date)

  return <time dateTime={date.toISOString()}>{formattedDate ?? '—'}</time>
}
