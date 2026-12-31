import type { CommentEmailTemplateProps } from '../notification-email'

import { CommentEmailTemplate } from '../notification-email'

// The export CLI renders with empty props. The preview server can supply overrides.
export default function CommentEmailPreview(props: Partial<CommentEmailTemplateProps>) {
  return <CommentEmailTemplate {...CommentEmailPreview.PreviewProps} {...props} />
}

CommentEmailPreview.PreviewProps = {
  comment: 'How do you choose which details to keep when a layout moves to a smaller screen?',
  commenterName: 'Mira Chen',
  date: 'November 18, 2026',
  commentUrl: 'https://example.invalid/blog/designing-for-small-screens?comment=preview-comment',
  postTitle: 'Designing for small screens',
  postUrl: 'https://example.invalid/blog/designing-for-small-screens',
  siteUrl: 'http://localhost:3000',
} satisfies CommentEmailTemplateProps
