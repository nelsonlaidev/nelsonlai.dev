import { css, cx } from '@detent/ui/css'
import { table } from '@detent/ui/recipes'
import { useId } from 'react'

const styles = table()

type TableProps = React.ComponentProps<'table'> & {
  caption?: string
}

export function Table(props: TableProps) {
  const { caption, className, ...rest } = props
  const captionId = useId()

  const card = (
    <div data-slot='table-container' className={styles.container}>
      <table
        data-slot='table'
        aria-labelledby={caption && !rest['aria-label'] ? captionId : undefined}
        className={cx(styles.root, className)}
        {...rest}
      />
    </div>
  )

  if (!caption) return card

  return (
    <figure className={css({ minWidth: '0' })}>
      {card}
      <figcaption id={captionId} data-slot='table-caption' className={cx(styles.caption, css({ textAlign: 'center' }))}>
        {caption}
      </figcaption>
    </figure>
  )
}

type TableHeaderProps = React.ComponentProps<'thead'>

export function TableHeader(props: TableHeaderProps) {
  const { className, ...rest } = props

  return <thead data-slot='table-header' className={cx(styles.header, className)} {...rest} />
}

type TableBodyProps = React.ComponentProps<'tbody'>

export function TableBody(props: TableBodyProps) {
  const { className, ...rest } = props

  return <tbody data-slot='table-body' className={cx(styles.body, className)} {...rest} />
}

type TableFooterProps = React.ComponentProps<'tfoot'>

export function TableFooter(props: TableFooterProps) {
  const { className, ...rest } = props

  return <tfoot data-slot='table-footer' className={cx(styles.footer, className)} {...rest} />
}

type TableRowProps = React.ComponentProps<'tr'>

export function TableRow(props: TableRowProps) {
  const { className, ...rest } = props

  return <tr data-slot='table-row' className={cx(styles.row, className)} {...rest} />
}

type TableHeadProps = React.ComponentProps<'th'>

export function TableHead(props: TableHeadProps) {
  const { className, ...rest } = props

  return <th data-slot='table-head' className={cx(styles.head, className)} {...rest} />
}

type TableCellProps = React.ComponentProps<'td'>

export function TableCell(props: TableCellProps) {
  const { className, ...rest } = props

  return <td data-slot='table-cell' className={cx(styles.cell, className)} {...rest} />
}

type TableCaptionProps = React.ComponentProps<'caption'>

export function TableCaption(props: TableCaptionProps) {
  const { className, ...rest } = props

  return <caption data-slot='table-caption' className={cx(styles.caption, className)} {...rest} />
}
