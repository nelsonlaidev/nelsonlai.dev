// Presentation tables keep the layout intact in email clients without modern CSS layout support.
/* oxlint-disable sonarjs/no-table-as-layout */

import type { CSSProperties } from 'react'
import type { Kind, Language } from '../notification-copy'

import { devices } from '@nelsonlaidev/brand/devices'

import { copy, excerpt, notificationLocale } from '../notification-copy'

export type CommonProps = {
  siteUrl: string
  postUrl: string
  postTitle: string
  date: string
  recipientLocale?: Language
  articleLocale?: Language
  avatarUrl?: string
}

type NotificationProps = CommonProps & {
  kind: Kind
  actor: string
  message: string
  actionUrl: string
  original?: string
  settingsUrl?: string
  unsubscribeUrl?: string
}

const ink = '#18181b'
const muted = '#616167'
const subtle = '#dedee2'
const link: CSSProperties = { color: muted, textDecoration: 'underline', textUnderlineOffset: 3 }
const table = { cellPadding: 0, cellSpacing: 0, border: 0, width: '100%' }
const safeWrap: CSSProperties = { overflowWrap: 'anywhere', wordBreak: 'break-word' }
const dark = `
  body,.sheet{background-color:#18181b!important;color:#fafafa!important}
  .primary{color:#fafafa!important}
  .secondary,.secondary a{color:#bbbbc2!important}
  .divider{border-color:#3d3d42!important}
  .stamp{filter:invert(1)}
  .quote{border-color:#52525a!important}
  .action{background:#ff713b!important;color:#141414!important;border-color:#e55822!important}
`

export function NotificationEmail(props: NotificationProps) {
  // This server-only email is rendered once per delivery and never hydrated.
  // oxlint-disable-next-line @eslint-react/purity
  const currentYear = new Date().getUTCFullYear()

  const { kind, siteUrl, postTitle, postUrl, actor, date, message, actionUrl, original, unsubscribeUrl, avatarUrl } =
    props
  const locale = notificationLocale(props.recipientLocale, props.articleLocale)
  const t = copy[locale]
  const isReply = kind === 'reply'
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
                          {t[kind]}
                          <span style={{ color: '#ff561c' }}>.</span>
                        </h1>
                        <div className='secondary article' style={{ color: muted, fontSize: 15, lineHeight: '23px' }}>
                          {t.on}{' '}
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
                        <img
                          src={asset(isReply ? devices.nl10.reply : devices.nl10.src)}
                          alt=''
                          width='150'
                          height='150'
                          style={{ display: 'block' }}
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div
                  className='divider'
                  style={{ margin: '23px 0 26px', borderTop: `1px solid ${subtle}`, fontSize: 1, lineHeight: '1px' }}
                ></div>
                {isReply && original && (
                  <div
                    className='secondary quote'
                    style={{ borderLeft: '2px solid #d4d4d9', paddingLeft: 16, marginBottom: 24, color: muted }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 600, lineHeight: '19px', marginBottom: 4 }}>{t.quote}</div>
                    <div style={{ fontSize: 15, lineHeight: '23px', ...safeWrap }} dir='auto'>
                      {excerpt(original, 200)}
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
                          {isReply ? t.viewReply : t.viewComment}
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
                        {t.why}
                        <br />
                        <a
                          className='prefs'
                          href={props.settingsUrl}
                          style={{ ...link, display: 'inline-block', lineHeight: '26px', marginRight: 18 }}
                        >
                          {t.manage}
                        </a>{' '}
                        {unsubscribeUrl && (
                          <a
                            className='prefs'
                            href={unsubscribeUrl}
                            style={{ ...link, display: 'inline-block', lineHeight: '26px' }}
                          >
                            {t.unsubscribe}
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
