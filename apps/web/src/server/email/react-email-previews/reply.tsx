import type { ReplyEmailTemplateProps } from '../notification-email'

import { ReplyEmailTemplate } from '../notification-email'

// The export CLI renders with empty props. The preview server can supply overrides.
export default function ReplyEmailPreview(props: Partial<ReplyEmailTemplateProps>) {
  return <ReplyEmailTemplate {...ReplyEmailPreview.PreviewProps} {...props} />
}

ReplyEmailPreview.PreviewProps = {
  reply:
    'I start with what the reader came to do. On a small screen, keeping the next action close to the text makes a real difference.',
  replierName: 'Alex Rivera',
  comment: 'How do you choose which details to keep when a layout moves to a smaller screen?',
  date: 'November 19, 2026',
  replyUrl: 'https://example.invalid/blog/designing-for-small-screens?comment=preview-comment&reply=preview-reply',
  postTitle: 'Designing for small screens',
  postUrl: 'https://example.invalid/blog/designing-for-small-screens',
  siteUrl: 'http://localhost:3000',
  settingsUrl: 'https://example.invalid/account/settings',
  unsubscribeUrl: 'https://example.invalid/unsubscribe?token=preview-only',
} satisfies ReplyEmailTemplateProps
