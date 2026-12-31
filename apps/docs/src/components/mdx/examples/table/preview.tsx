import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@nelsonlaidev/ui/components/table'

const inventory = [
  { name: 'Dial', category: 'Controls', count: 8 },
  { name: 'Slider', category: 'Controls', count: 4 },
  { name: 'Meter', category: 'Displays', count: 3 },
]

export default function TablePreview() {
  return (
    <div className='w-full max-w-xl min-w-0'>
      <Table caption='Studio inventory' containerProps={{ role: 'region', 'aria-label': 'Inventory columns' }}>
        <TableHeader>
          <TableRow>
            <TableHead scope='col'>Part</TableHead>
            <TableHead scope='col'>Category</TableHead>
            <TableHead scope='col' className='text-right'>
              Quantity
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {inventory.map((row) => (
            <TableRow key={row.name}>
              <TableCell className='font-medium'>{row.name}</TableCell>
              <TableCell>{row.category}</TableCell>
              <TableCell className='text-right'>{row.count}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={2}>Total</TableCell>
            <TableCell className='text-right'>{inventory.reduce((total, part) => total + part.count, 0)}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}
