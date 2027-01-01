// cspell:language en-US,es,pt-br

export const translations = {
  en: {
    comment: 'New comment',
    reply: 'New reply',
    on: 'On',
    quote: 'Your comment',
    viewComment: 'View comment',
    viewReply: 'View reply',
    why: 'You received this email because someone replied to your comment.',
    manage: 'Manage notifications',
    unsubscribe: 'Stop emails about replies to this comment',
    commented: '{actor} commented on “{title}”',
    replied: '{actor} replied to your comment on “{title}”',
  },
  'zh-TW': {
    comment: '新留言',
    reply: '留言有新回覆',
    on: '來自',
    quote: '你的留言',
    viewComment: '查看留言',
    viewReply: '查看回覆',
    why: '你收到這封信，是因為有人回覆了你的留言。',
    manage: '管理通知',
    unsubscribe: '停止接收這則留言的回覆通知',
    commented: '{actor} 在〈{title}〉留下了新留言',
    replied: '{actor} 回覆了你在〈{title}〉的留言',
  },
  'zh-CN': {
    comment: '新评论',
    reply: '评论有新回复',
    on: '来自',
    quote: '你的评论',
    viewComment: '查看评论',
    viewReply: '查看回复',
    why: '你收到这封邮件，是因为有人回复了你的评论。',
    manage: '管理通知',
    unsubscribe: '停止接收这条评论的回复通知',
    commented: '{actor} 在《{title}》下发表了评论',
    replied: '{actor} 回复了你在《{title}》下的评论',
  },
  ja: {
    comment: '新しいコメント',
    reply: '新しい返信',
    on: '記事',
    quote: 'あなたのコメント',
    viewComment: 'コメントを見る',
    viewReply: '返信を見る',
    why: 'あなたのコメントに返信があったため、このメールをお送りしました。',
    manage: '通知設定',
    unsubscribe: 'このコメントへの返信通知を停止',
    commented: '{actor}さんが「{title}」にコメントしました',
    replied: '{actor}さんが「{title}」のコメントに返信しました',
  },
  es: {
    comment: 'Nuevo comentario',
    reply: 'Nueva respuesta',
    on: 'En',
    quote: 'Tu comentario',
    viewComment: 'Ver comentario',
    viewReply: 'Ver respuesta',
    why: 'Recibes este correo porque alguien respondió a tu comentario.',
    manage: 'Gestionar notificaciones',
    unsubscribe: 'Dejar de recibir avisos de respuestas a este comentario',
    commented: '{actor} comentó en «{title}»',
    replied: '{actor} respondió a tu comentario en «{title}»',
  },
  'pt-BR': {
    comment: 'Novo comentário',
    reply: 'Nova resposta',
    on: 'Em',
    quote: 'Seu comentário',
    viewComment: 'Ver comentário',
    viewReply: 'Ver resposta',
    why: 'Você recebeu este e-mail porque alguém respondeu ao seu comentário.',
    manage: 'Gerenciar notificações',
    unsubscribe: 'Parar de receber avisos de respostas a este comentário',
    commented: '{actor} comentou em “{title}”',
    replied: '{actor} respondeu ao seu comentário em “{title}”',
  },
} as const

export type Locale = keyof typeof translations
export type Kind = 'comment' | 'reply'
export type Language = string | null | undefined

function supported(value: Language): value is Locale {
  return typeof value === 'string' && Object.hasOwn(translations, value)
}

export function notificationLocale(recipient?: Language, article?: Language): Locale {
  if (supported(recipient)) return recipient
  return supported(article) ? article : 'en'
}

const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export function excerpt(text: string, limit = 145) {
  const clean = text.replaceAll(/\s+/gu, ' ').trim()
  if (limit <= 0) return ''

  const chars = Array.from(graphemeSegmenter.segment(clean), (part) => part.segment)

  return chars.length > limit ? `${chars.slice(0, limit - 1).join('')}…` : clean
}

export function notificationSubject(kind: Kind, locale: Locale, actor: string, title: string) {
  const template = translations[locale][kind === 'reply' ? 'replied' : 'commented']
  return template.replaceAll(/\{actor\}|\{title\}/g, (key) =>
    key === '{actor}' ? excerpt(actor, 64) : excerpt(title, 150),
  )
}

export function notificationDate(value: Date, locale: Locale, timeZone = 'UTC') {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone }).format(value)
}
