import type { Kind, Locale } from './notification-copy'

import { renderToStaticMarkup } from 'react-dom/server'

import { excerpt, notificationDate, notificationSubject } from './notification-copy'
import CommentEmailTemplate from './templates/comment'
import ReplyEmailTemplate from './templates/reply'

// cspell:language en-US,es,pt-br
const samples = {
  en: {
    postTitle: 'E2E Testing with Better Auth',
    question: 'Do you create a new session for every test, or reuse one across the whole suite?',
    answer: 'I create a fresh session for each test. That way one test can sign out without affecting the next one.',
    longQuestion:
      'I have a few tests that update the same profile. They run fine locally, but occasionally fail when two workers run in parallel. I wonder if they’re both writing to the same user record.',
    longAnswer:
      'For tests that change a profile, I give each worker a separate user as well. That keeps parallel runs from changing each other’s data.\n\nI also clean up the test data at the end of each run. It makes the next failure much easier to track down.',
  },
  'zh-TW': {
    postTitle: '使用 Better Auth 進行端到端測試',
    question: '你會為每個測試建立新的工作階段，還是讓整組測試共用同一個？',
    answer: '我會為每個測試建立獨立的工作階段。這樣即使其中一個測試登出了，也不會影響下一個測試。',
    longQuestion:
      '我有幾個測試會更新同一份個人資料。在本機執行時都很正常，但兩個測試並行時偶爾會失敗。我懷疑是因為它們同時改了同一位使用者的紀錄。',
    longAnswer:
      '如果測試會修改個人資料，我也會為每個執行程序建立不同的使用者。這樣即使多個測試同時執行，彼此的資料也不會互相影響。\n\n我還會在每次執行結束時清除測試資料，方便下次追查問題。',
  },
  'zh-CN': {
    postTitle: '使用 Better Auth 进行端到端测试',
    question: '你会为每个测试创建新的会话，还是让整组测试共用一个会话？',
    answer: '我会为每个测试创建独立的会话。这样即使一个测试退出登录，也不会影响下一个测试。',
    longQuestion:
      '我的几个测试会更新同一份个人资料。在本地运行时都很正常，但两个测试并行时偶尔会失败。我怀疑是它们同时修改了同一用户的记录。',
    longAnswer:
      '如果测试会修改个人资料，我也会为每个进程创建不同的用户。这样即使多个测试同时运行，也不会互相影响。\n\n我还会在每次运行结束时清理测试数据，方便下次排查问题。',
  },
  ja: {
    postTitle: 'Better Auth を使った E2E テスト',
    question: 'テストごとに新しいセッションを作りますか？ それとも全体で共有しますか？',
    answer: 'テストごとに新しいセッションを作っています。あるテストでログアウトしても、次のテストに影響しません。',
    longQuestion:
      '同じプロフィールを更新するテストがいくつかあります。ローカルでは問題ありませんが、並列実行すると失敗することがあります。同じユーザーのデータを同時に更新しているのかもしれません。',
    longAnswer:
      'プロフィールを変更する場合は、ワーカーごとにユーザーも分けています。並列で動かしても、他のテストのデータが変わりません。\n\n実行後にはテストデータも削除します。次に失敗したときに原因を特定しやすくなります。',
  },
  es: {
    postTitle: 'Pruebas E2E con Better Auth',
    question: '¿Creas una sesión para cada prueba o usas la misma para todas?',
    answer: 'Creo una sesión para cada prueba. Así, si una cierra la sesión, la siguiente no se ve afectada.',
    longQuestion:
      'Varias de mis pruebas actualizan el mismo perfil. Funcionan en local, pero a veces fallan al ejecutarse en paralelo. Quizás modifican el mismo registro a la vez.',
    longAnswer:
      'Para las pruebas que modifican un perfil, también uso una cuenta distinta en cada proceso. Así evito que los cambios afecten a otras pruebas.\n\nAl terminar, borro los datos de prueba. Esto facilita encontrar la causa del siguiente fallo.',
  },
  'pt-BR': {
    postTitle: 'Testes E2E com Better Auth',
    question: 'Você cria uma sessão para cada teste ou usa a mesma para todos?',
    answer: 'Crio uma sessão para cada teste. Assim, se um teste encerrar a sessão, o próximo não será afetado.',
    longQuestion:
      'Alguns dos meus testes atualizam o mesmo perfil. Funcionam bem localmente, mas às vezes falham quando rodam em paralelo. Talvez estejam alterando o mesmo registro ao mesmo tempo.',
    longAnswer:
      'Nos testes que alteram um perfil, uso uma conta diferente por processo. Assim, os testes paralelos não alteram os dados uns dos outros.\n\nTambém limpo os dados de teste no final de cada execução. Isso facilita encontrar a causa da próxima falha.',
  },
}

type EmailPreviewOptions = {
  locale: Locale
  template: Kind
  length: 'short' | 'long'
}

export function renderEmailPreview(options: EmailPreviewOptions) {
  const { locale, template, length } = options
  const { postTitle, question, answer, longQuestion, longAnswer } = samples[locale]
  const isReply = template === 'reply'
  const actor = isReply ? 'Alex Rivera' : 'Mira Chen'
  const comment = length === 'short' ? question : `${question}\n\n${longQuestion}`
  const reply = length === 'short' ? answer : `${answer}\n\n${longAnswer}`

  const common = {
    siteUrl: 'https://example.invalid',
    postTitle,
    postUrl: '#preview',
    comment,
    recipientLocale: locale,
    date: notificationDate(new Date(isReply ? '2026-12-19T13:00Z' : '2026-12-18T13:00Z'), locale),
    avatarUrl: isReply ? '/images/email/alex.png' : '/images/email/mira.png',
  }

  const email = isReply ? (
    <ReplyEmailTemplate
      {...common}
      reply={reply}
      replierName={actor}
      replyUrl='#preview'
      settingsUrl='#preview'
      unsubscribeUrl='#preview'
    />
  ) : (
    <CommentEmailTemplate {...common} commenterName={actor} commentUrl='#preview' />
  )

  // Only serve local assets and inert links. Leave image loading to the preview's image setting.
  const html = renderToStaticMarkup(email)
    .replaceAll(/<link\b[^>]+rel="preload"[^>]*>/g, '')
    .replaceAll(/href="https:\/\/example\.invalid[^"]*"/g, 'href="#preview"')
    .replaceAll('https://example.invalid/', '/')

  return {
    html: `<!doctype html>${html}`,
    subject: notificationSubject(template, locale, actor, postTitle),
    snippet: excerpt(isReply ? reply : comment, 118),
  }
}
