// Presentation tables keep the layout intact in email clients without modern CSS layout support.
/* oxlint-disable sonarjs/no-table-as-layout */

import type { Language } from './i18n'

import { Printer } from '@nelsonlaidev/devices/nl10'

import { m } from '@/paraglide/messages'

import { excerpt, notificationLocale } from './i18n'

type CommonProps = {
  siteUrl: string
  postUrl: string
  postTitle: string
  comment: string
  date: string
  recipientLocale?: Language
  articleLocale?: Language
  avatarUrl?: string
}

export type CommentEmailTemplateProps = CommonProps & {
  commenterName: string
  commentUrl: string
}

export type ReplyEmailTemplateProps = CommonProps & {
  reply: string
  replierName: string
  replyUrl: string
  settingsUrl: string
  unsubscribeUrl: string
}

type NotificationProps =
  | ({ kind: 'comment' } & CommentEmailTemplateProps)
  | ({ kind: 'reply' } & ReplyEmailTemplateProps)

export function CommentEmailTemplate(props: CommentEmailTemplateProps) {
  return <NotificationEmail {...props} kind='comment' />
}

export function ReplyEmailTemplate(props: ReplyEmailTemplateProps) {
  return <NotificationEmail {...props} kind='reply' />
}

const ink = '#18181b'
const muted = '#616167'
const subtle = '#dedee2'
const link: React.CSSProperties = { color: muted, textDecoration: 'underline', textUnderlineOffset: 3 }
const table = { cellPadding: 0, cellSpacing: 0, border: 0, width: '100%' }
const safeWrap: React.CSSProperties = { overflowWrap: 'anywhere', wordBreak: 'break-word' }
const dark = `
  body,.sheet{background-color:#18181b!important;color:#fafafa!important}
  .primary{color:#fafafa!important}
  .secondary,.secondary a{color:#bbbbc2!important}
  .divider{border-color:#3d3d42!important}
  .stamp{filter:invert(1)}
  .quote{border-color:#52525a!important}
  .action{background:#ff713b!important;color:#141414!important;border-color:#e55822!important}
`

function NotificationEmail(props: NotificationProps) {
  // This server-only email is rendered once per delivery and never hydrated.
  // oxlint-disable-next-line @eslint-react/purity
  const currentYear = new Date().getUTCFullYear()

  const { kind, siteUrl, postTitle, postUrl, date, avatarUrl } = props
  const isReply = kind === 'reply'
  const actor = isReply ? props.replierName : props.commenterName
  const message = isReply ? props.reply : props.comment
  const actionUrl = isReply ? props.replyUrl : props.commentUrl
  const locale = notificationLocale(props.recipientLocale, props.articleLocale)
  const asset = (path: string) => new URL(path, siteUrl).href
  const font = asset('/fonts/geist-latin-wght-normal.woff2')
  const fontFamily = 'Geist, -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif'
  const css = `
    @font-face{font-family:Geist;font-style:normal;font-weight:100 900;src:url("${font}") format("woff2")}
    body{margin:0;padding:0;-webkit-text-size-adjust:100%}
    table{border-spacing:0}a{color:inherit}
    .plain{display:none}
    @media screen and (max-width:520px) {
      .pad{padding:24px 20px!important}
      .unit{width:92px!important}
      .unit img{width:92px!important;height:92px!important}
      .headline{font-size:27px!important;line-height:32px!important;letter-spacing:-.8px!important;margin-top:21px!important}
      .brand{font-size:16px!important}
      .stamp{width:26px!important;height:18px!important}
      .article{font-size:14px!important;line-height:21px!important}
      .bottom{padding-top:26px!important}
      .prefs{display:block!important;margin:0!important}
    }
    @media screen and (max-width:320px) {
      .pad{padding:22px 16px!important}
      .unit{width:76px!important}
      .unit img{width:76px!important;height:76px!important}
      .headline{font-size:24px!important;line-height:29px!important}
    }
    @media (prefers-color-scheme: dark) {${dark}}
  `
  return (
    <html lang={locale}>
      <head>
        <meta charSet='utf-8' />
        <meta name='viewport' content='width=device-width, initial-scale=1' />
        <meta name='color-scheme' content='light dark' />
        <meta name='supported-color-schemes' content='light dark' />
        <style>{css}</style>
      </head>
      <body style={{ backgroundColor: '#ffffff', fontFamily, color: ink, margin: 0 }}>
        <div
          className='plain'
          data-skip-in-text='true'
          style={{ display: 'none', maxHeight: 0, overflow: 'hidden', opacity: 0, fontSize: 1 }}
        >
          {excerpt(message, 118)}
        </div>
        <table
          role='presentation'
          {...table}
          className='sheet'
          align='center'
          style={{
            backgroundColor: '#fff',
            maxWidth: 600,
            margin: '0 auto',
            tableLayout: 'fixed',
            fontFamily,
            ...safeWrap,
          }}
        >
          <tbody>
            <tr>
              <td className='pad' style={{ padding: '32px 40px 29px' }}>
                <table role='presentation' {...table} style={{ tableLayout: 'fixed' }}>
                  <tbody>
                    <tr>
                      <td style={{ verticalAlign: 'middle', ...safeWrap }}>
                        <a
                          className='primary brand'
                          href={siteUrl}
                          style={{
                            color: ink,
                            textDecoration: 'none',
                            fontSize: 17,
                            fontWeight: 630,
                            letterSpacing: '-.45px',
                            lineHeight: '24px',
                          }}
                        >
                          <img
                            className='stamp'
                            src={asset('/images/email/nl.png')}
                            alt=''
                            width='32'
                            height='23'
                            style={{ verticalAlign: 'middle', marginRight: 10 }}
                          />
                          Nelson Lai
                        </a>
                        <h1
                          className='primary headline'
                          style={{
                            fontSize: 35,
                            lineHeight: '40px',
                            letterSpacing: '-1.45px',
                            fontWeight: 620,
                            color: ink,
                            margin: '29px 0 8px',
                          }}
                        >
                          {isReply
                            ? m.email_notification_reply({}, { locale })
                            : m.email_notification_comment({}, { locale })}
                          <span style={{ color: '#ff561c' }}>.</span>
                        </h1>
                        <div className='secondary article' style={{ color: muted, fontSize: 15, lineHeight: '23px' }}>
                          {m.email_notification_on({}, { locale })}{' '}
                          <a
                            className='primary'
                            href={postUrl}
                            style={{ ...link, color: ink, fontWeight: 510, textDecorationColor: '#a7a7ab' }}
                          >
                            {postTitle}
                          </a>
                        </div>
                      </td>
                      <td className='unit' width='150' align='right' style={{ verticalAlign: 'middle' }}>
                        <Printer reply={isReply} siteUrl={siteUrl} />
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div
                  className='divider'
                  style={{ margin: '23px 0 26px', borderTop: `1px solid ${subtle}`, fontSize: 1, lineHeight: '1px' }}
                ></div>
                {isReply && props.comment && (
                  <div
                    className='secondary quote'
                    style={{ borderLeft: '2px solid #d4d4d9', paddingLeft: 16, marginBottom: 24, color: muted }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 600, lineHeight: '19px', marginBottom: 4 }}>
                      {m.email_notification_quote({}, { locale })}
                    </div>
                    <div style={{ fontSize: 15, lineHeight: '23px', ...safeWrap }} dir='auto'>
                      {excerpt(props.comment, 200)}
                    </div>
                  </div>
                )}
                <table role='presentation' {...table} style={{ tableLayout: 'fixed' }}>
                  <tbody>
                    <tr>
                      {avatarUrl && (
                        <td className='portrait' width='54' style={{ verticalAlign: 'middle' }}>
                          <img
                            src={avatarUrl}
                            alt=''
                            width='42'
                            height='42'
                            style={{ borderRadius: 10, display: 'block' }}
                          />
                        </td>
                      )}
                      <td style={{ verticalAlign: 'middle' }}>
                        <div
                          dir='auto'
                          className='primary'
                          style={{
                            fontSize: 16,
                            lineHeight: '23px',
                            fontWeight: 620,
                            letterSpacing: '-.26px',
                            color: ink,
                            ...safeWrap,
                          }}
                        >
                          {actor}
                        </div>
                        <div className='secondary' style={{ fontSize: 13, lineHeight: '20px', color: muted }}>
                          {date}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <p
                  className='primary'
                  style={{
                    fontSize: 17,
                    lineHeight: '27px',
                    margin: '14px 0 24px',
                    whiteSpace: 'pre-wrap',
                    color: ink,
                    ...safeWrap,
                  }}
                  dir='auto'
                >
                  {message}
                </p>
                <table role='presentation' {...table} style={{ width: 'auto' }} width='auto'>
                  <tbody>
                    <tr>
                      <td
                        className='action'
                        align='center'
                        style={{ borderRadius: 10, backgroundColor: '#ff632e', borderBottom: '3px solid #d94712' }}
                      >
                        <a
                          className='action'
                          href={actionUrl}
                          style={{
                            fontFamily,
                            display: 'inline-block',
                            padding: '12px 21px',
                            fontSize: 15,
                            lineHeight: '21px',
                            fontWeight: 620,
                            letterSpacing: '-.2px',
                            color: '#161310',
                            textDecoration: 'none',
                            borderRadius: 10,
                          }}
                        >
                          {isReply
                            ? m.email_notification_view_reply({}, { locale })
                            : m.email_notification_view_comment({}, { locale })}
                        </a>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div className='bottom' style={{ paddingTop: 34 }}>
                  <div
                    className='divider secondary'
                    style={{
                      borderTop: `1px solid ${subtle}`,
                      paddingTop: 19,
                      fontSize: 13,
                      lineHeight: '21px',
                      color: muted,
                    }}
                  >
                    {isReply && (
                      <div style={{ marginBottom: 15 }}>
                        {m.email_notification_why({}, { locale })}
                        <br />
                        <a
                          className='prefs'
                          href={props.settingsUrl}
                          style={{ ...link, display: 'inline-block', lineHeight: '26px', marginRight: 18 }}
                        >
                          {m.email_notification_manage({}, { locale })}
                        </a>{' '}
                        {props.unsubscribeUrl && (
                          <a
                            className='prefs'
                            href={props.unsubscribeUrl}
                            style={{ ...link, display: 'inline-block', lineHeight: '26px' }}
                          >
                            {m.email_notification_unsubscribe({}, { locale })}
                          </a>
                        )}
                      </div>
                    )}
                    © {currentYear} Nelson Lai
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  )
}
