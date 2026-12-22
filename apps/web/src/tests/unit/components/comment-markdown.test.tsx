import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { CommentMarkdown } from '@/features/comments/comment-markdown'

test('comment Markdown keeps prose and suppresses raw HTML and embedded images', () => {
  const { container } = render(
    <CommentMarkdown>
      {'**Text** ![Description](https://example.invalid/avatar.png) <iframe src="/"></iframe> <img src="/">'}
    </CommentMarkdown>,
  )

  expect(screen.getByText('Text').tagName).toBe('STRONG')
  expect(container).toHaveTextContent('Description')
  expect(container.querySelector('iframe, img')).toBeNull()
})
