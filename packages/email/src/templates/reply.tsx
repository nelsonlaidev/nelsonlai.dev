import type { CommonProps } from '../components/notification-email'

import { NotificationEmail } from '../components/notification-email'

export type ReplyEmailTemplateProps = CommonProps & {
  comment: string
  reply: string
  replierName: string
  replyUrl: string
  settingsUrl: string
  unsubscribeUrl: string
}

function ReplyEmailTemplate(props: ReplyEmailTemplateProps) {
  return (
    <NotificationEmail
      siteUrl={props.siteUrl}
      postUrl={props.postUrl}
      postTitle={props.postTitle}
      date={props.date}
      recipientLocale={props.recipientLocale}
      articleLocale={props.articleLocale}
      avatarUrl={props.avatarUrl}
      settingsUrl={props.settingsUrl}
      unsubscribeUrl={props.unsubscribeUrl}
      kind='reply'
      actor={props.replierName}
      message={props.reply}
      original={props.comment}
      actionUrl={props.replyUrl}
    />
  )
}

export default ReplyEmailTemplate
