import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@detent/ui/components/table'
import { css, cx } from '@detent/ui/css'
import MarkdownToJSX from 'markdown-to-jsx'
import { memo } from 'react'

import { MdxLink } from '@/components/mdx/mdx-link'

import { CommentCodeBlock } from './comment-code-block'
import { CommentTable } from './comment-table'

type CommentMarkdownProps = React.ComponentProps<'div'> & {
  children: string
}

function CommentHeading(props: React.PropsWithChildren) {
  const { children } = props

  return (
    <p>
      <strong>{children}</strong>
    </p>
  )
}

function CommentImage(props: Pick<React.ComponentProps<'img'>, 'alt'>) {
  const { alt } = props

  return alt ?? null
}

export const CommentMarkdown = memo((props: CommentMarkdownProps) => {
  const { children, className, ...rest } = props

  return (
    <div
      className={cx(
        'prose',
        css({ minWidth: '0', marginLeft: '0.5', paddingBlock: '3', overflowWrap: 'break-word' }),
        className,
      )}
      {...rest}
    >
      <MarkdownToJSX
        options={{
          overrides: {
            a: MdxLink,
            h1: CommentHeading,
            h2: CommentHeading,
            h3: CommentHeading,
            h4: CommentHeading,
            h5: CommentHeading,
            h6: CommentHeading,
            img: CommentImage,
            pre: CommentCodeBlock,
            table: CommentTable,
            thead: TableHeader,
            tbody: TableBody,
            tr: TableRow,
            th: TableHead,
            td: TableCell,
          },
          disableParsingRawHTML: true,
        }}
      >
        {children}
      </MarkdownToJSX>
    </div>
  )
})

CommentMarkdown.displayName = 'CommentMarkdown'
