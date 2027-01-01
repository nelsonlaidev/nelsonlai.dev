# Notification emails

The website renders blog comment and reply notifications with React Email and sends them through Resend.

Use `CommentEmailTemplate` or `ReplyEmailTemplate` to render a notification and `sendEmail` for delivery. Set `SITE_URL`, `RESEND_FROM_EMAIL`, and `RESEND_API_KEY` for delivery.

## Delivery

The API sends notifications after the comment transaction commits. New top-level comments use the article language and go to `AUTHOR_EMAIL`, except for comments by the author or an admin. Replies use the language the recipient was using when they wrote the comment. Older comments without a saved language use the article language. Settings and unsubscribe links follow the email language. Article links use a published translation when available.

The API checks reply preferences and per-comment unsubscribes before sending. It skips replies to yourself. A provider failure or a three-second delivery timeout leaves the saved comment intact. Delivery is best effort, with no automatic retries.

## Notification previews

The website's [email showcase](https://nelsonlai.dev/emails) uses the same [templates](notification-email.tsx), renderer and Paraglide messages as delivery. [Sample conversations](web-preview.tsx) use local images and inactive links in all six languages.

Run `pnpm --filter @nelsonlaidev/scripts readme:images` to capture both templates from the showcase.

| New comment                                                                           | Reply                                                                             |
| ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ![Comment notification](../../../../../.github/images/comment-notification-email.png) | ![Reply notification](../../../../../.github/images/reply-notification-email.png) |

Check the [templates](notification-email.tsx) with long names, blocked images and plain text. Use preview data for screenshots. Refresh both images with [the screenshot tool](../../../../../packages/scripts/README.md) after changing the layout.
