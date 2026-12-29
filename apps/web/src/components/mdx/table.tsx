// Static MDX table content.
// Array index keys are acceptable here because rows/cells are fixed
// and not reordered, inserted, or removed dynamically.
/* oxlint-disable @eslint-react/no-array-index-key */
import {
  Table as UITable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@nelsonlaidev/ui/components/table'

type TableProps = {
  caption?: string
  headers: string[]
  rows: string[][]
}

export function Table(props: TableProps) {
  const { caption, headers, rows } = props

  return (
    <UITable caption={caption} aria-label={caption ? undefined : headers.join(', ')} className='not-prose'>
      <TableHeader>
        <TableRow>
          {headers.map((header, index) => (
            <TableHead key={index} scope='col'>
              {header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, rowIndex) => (
          <TableRow key={rowIndex}>
            {row.map((cell, cellIndex) => (
              <TableCell key={cellIndex}>{cell}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </UITable>
  )
}
