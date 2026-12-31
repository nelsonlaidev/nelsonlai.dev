import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@nelsonlaidev/ui/components/table'

export default function EmptyTable() {
  return (
    <Table aria-label='Parts search results' containerProps={{ className: 'max-w-md' }}>
      <TableHeader>
        <TableRow>
          <TableHead scope='col'>Part</TableHead>
          <TableHead scope='col'>Category</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell colSpan={2} className='h-24 text-center text-muted-foreground'>
            No parts match this search.
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}
