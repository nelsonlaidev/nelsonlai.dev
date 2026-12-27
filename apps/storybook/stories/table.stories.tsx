import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@nelsonlaidev/ui/components/table'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component:
          'Keep wide rows inside the table scroll area. Only interactive rows highlight on hover. Use a caption and an explicit empty state.',
      },
    },
  },
  title: 'Data/Table',
})

export const AnatomyAndOverflow = meta.story({
  render: () => (
    <div className='max-w-2xl'>
      <Table caption='Local component inventory'>
        <TableHeader>
          <TableRow>
            <TableHead scope='col'>Component</TableHead>
            <TableHead scope='col'>Category</TableHead>
            <TableHead scope='col'>Description</TableHead>
            <TableHead scope='col' className='text-right'>
              Examples
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[
            { name: 'Button', category: 'Actions', count: 8 },
            { name: 'Drawer', category: 'Overlays', count: 4 },
            { name: 'Chart', category: 'Display', count: 3 },
          ].map((row) => (
            <TableRow key={row.name}>
              <TableCell className='font-medium'>{row.name}</TableCell>
              <TableCell>{row.category}</TableCell>
              <TableCell>Long text to exercise the table overflow container on small screens.</TableCell>
              <TableCell className='text-right'>{row.count}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>Total examples</TableCell>
            <TableCell className='text-right'>15</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  ),
})

export const Empty = meta.story({
  render: () => (
    <Table caption='No matching local items'>
      <TableHeader>
        <TableRow>
          <TableHead scope='col'>Name</TableHead>
          <TableHead scope='col'>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-state='empty'>
          <TableCell colSpan={2} className='h-24 text-center text-muted-foreground'>
            No items to display.
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
})
