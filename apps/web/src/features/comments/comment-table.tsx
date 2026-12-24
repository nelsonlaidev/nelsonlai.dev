import { Table } from '@detent/ui/components/table'
import { css, cx } from '@detent/ui/css'

export function CommentTable(props: React.ComponentProps<typeof Table>) {
  return (
    <div className={cx('not-prose', css({ marginBlock: '2' }))}>
      <Table {...props} />
    </div>
  )
}
