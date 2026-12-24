import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@detent/ui/components/table'
import { css } from '@detent/ui/css'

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
    <div className={css({ maxWidth: '2xl' })}>
      <Table caption='Local component inventory'>
        <TableHeader>
          <TableRow>
            <TableHead scope='col'>Component</TableHead>
            <TableHead scope='col'>Category</TableHead>
            <TableHead scope='col'>Description</TableHead>
            <TableHead scope='col' className={css({ textAlign: 'right' })}>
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
              <TableCell className={css({ fontWeight: 'medium' })}>{row.name}</TableCell>
              <TableCell>{row.category}</TableCell>
              <TableCell>Long text to exercise the table overflow container on small screens.</TableCell>
              <TableCell className={css({ textAlign: 'right' })}>{row.count}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>Total examples</TableCell>
            <TableCell className={css({ textAlign: 'right' })}>15</TableCell>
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
          <TableCell colSpan={2} className={css({ height: '24', color: 'muted-foreground', textAlign: 'center' })}>
            No items to display.
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
})
