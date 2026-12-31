# @nelsonlaidev/email

This package renders blog comment and reply notifications with React Email and sends them through Resend.

Use `CommentEmailTemplate` or `ReplyEmailTemplate` to render a notification and `sendEmail` for delivery. Set `SITE_URL`, `RESEND_FROM_EMAIL`, and `RESEND_API_KEY` for delivery.

## Delivery

The API sends notifications after the comment transaction commits. New top-level comments use the article language and go to `AUTHOR_EMAIL`, except for comments by the author or an admin. Replies use the language the recipient was using when they wrote the comment. Older comments without a saved language use the article language. Settings and unsubscribe links follow the email language. Article links use a published translation when available.

The API checks reply preferences and per-comment unsubscribes before sending. It skips replies to yourself. A provider failure or a three-second delivery timeout leaves the saved comment intact. Delivery is best effort, with no automatic retries.

## Verify

Check the variables selected by [.env.schema](.env.schema) with `pnpm --filter @nelsonlaidev/email env:check`. Run `pnpm --filter @nelsonlaidev/email typecheck` after changing the public API.

## Notification previews

Both previews use the [same templates](src/notification-email.tsx) and [localized text and formatting](src/i18n.ts) as delivery.

- The website's `/emails` page uses [web-preview.tsx](src/web-preview.tsx) to render sample conversations in six languages with inactive links.
- Run `pnpm email:dev` to inspect the [React Email previews](src/react-email-previews/) locally. Run `pnpm email:export` to generate HTML for the README screenshots.

| New comment                                                                  | Reply                                                                    |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| ![Comment notification](../../.github/images/comment-notification-email.png) | ![Reply notification](../../.github/images/reply-notification-email.png) |

Check the [templates](src/notification-email.tsx) with long names, blocked images and plain text. Use preview data for screenshots. Refresh both images with [the screenshot tool](../scripts/README.md) after changing the layout.
