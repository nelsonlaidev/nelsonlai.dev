import type { CommonProps } from '../components/notification-email'

import { NotificationEmail } from '../components/notification-email'

export type CommentEmailTemplateProps = CommonProps & {
  comment: string
  commenterName: string
  commentUrl: string
}

function CommentEmailTemplate(props: CommentEmailTemplateProps) {
  return (
    <NotificationEmail
      siteUrl={props.siteUrl}
      postUrl={props.postUrl}
      postTitle={props.postTitle}
      date={props.date}
      recipientLocale={props.recipientLocale}
      articleLocale={props.articleLocale}
      avatarUrl={props.avatarUrl}
      kind='comment'
      actor={props.commenterName}
      message={props.comment}
      actionUrl={props.commentUrl}
    />
  )
}

export default CommentEmailTemplate
