# @nelsonlaidev/email

This package renders blog comment and reply notifications with React Email and sends them through Resend.

Use `CommentEmailTemplate` or `ReplyEmailTemplate` to render a notification and `sendEmail` for delivery. Set `SITE_URL`, `RESEND_FROM_EMAIL`, and `RESEND_API_KEY` for delivery. Run `pnpm --filter @nelsonlaidev/email email:dev` to inspect templates locally.

## Verify

Check the variables selected by [.env.schema](.env.schema) with `pnpm --filter @nelsonlaidev/email env:check`. Run `pnpm --filter @nelsonlaidev/email typecheck` after changing the public API.

## Notification previews

| New comment                                                                  | Reply                                                                    |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| ![Comment notification](../../.github/images/comment-notification-email.png) | ![Reply notification](../../.github/images/reply-notification-email.png) |

Check the [templates](src/) with long names, blocked images and plain text. Use preview data for screenshots. Refresh both images with [the screenshot tool](../scripts/README.md) after changing the layout.
