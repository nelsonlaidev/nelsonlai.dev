import type { BundledLanguage } from 'shiki'
import type { createJavaScriptRegexEngine } from 'shiki/engine/javascript'

import { DEFAULT_SHIKI_THEME } from '@detent/mdx/theme'
import { css } from '@detent/ui/css'
import { Fragment, useEffect, useState } from 'react'

import { CodeBlock } from '@/components/mdx/code-block'

let engine: ReturnType<typeof createJavaScriptRegexEngine> | undefined

type CommentCodeBlockProps = {
  children: React.ReactElement<{
    children: string
    className?: string
    title?: string
  }>
}

export function CommentCodeBlock(props: CommentCodeBlockProps) {
  const {
    children: {
      props: { children: code, className, title },
    },
  } = props
  const lang =
    className
      ?.split(' ')
      .find((name) => /^(?:lang-|language-)/.test(name))
      ?.replace(/^(?:lang-|language-)/, '') ?? 'plaintext'
  const [highlighted, setHighlighted] = useState<{
    code: string
    lang: string
    name?: string
    lines: React.ReactNode[]
    style: React.CSSProperties
  }>()

  useEffect(() => {
    let cancelled = false

    async function highlight() {
      try {
        const [
          { getSingletonHighlighter, getTokenStyleObject },
          { createJavaScriptRegexEngine: createEngine },
          { bundledLanguagesInfo },
        ] = await Promise.all([import('shiki'), import('shiki/engine/javascript'), import('shiki/langs')])
        engine ??= createEngine()
        const languageInfo = bundledLanguagesInfo.find((info) => info.id === lang || info.aliases?.includes(lang))
        const language = languageInfo ? (lang as BundledLanguage) : 'plaintext'
        const highlighter = await getSingletonHighlighter({
          langs: [language],
          themes: [DEFAULT_SHIKI_THEME],
          engine,
        })
        const { tokens, fg } = highlighter.codeToTokens(code, {
          lang: language,
          theme: DEFAULT_SHIKI_THEME,
        })
        if (cancelled) return

        let lineOffset = 0
        const lines = tokens.map((line, lineIndex) => {
          const offset = lineOffset
          lineOffset += line.reduce((length, token) => length + token.content.length, 0) + 1

          return (
            <Fragment key={offset}>
              {lineIndex > 0 ? '\n' : null}
              {/* Shiki's line selector is also used for wrapped indentation in CodeBlock. */}
              <span className='line'>
                {line.map((token) => {
                  const style = getTokenStyleObject(token)

                  return (
                    <span
                      key={token.offset}
                      style={{
                        color: style.color,
                        backgroundColor: style['background-color'],
                        fontStyle: style['font-style'],
                        fontWeight: style['font-weight'],
                        textDecoration: style['text-decoration'],
                      }}
                    >
                      {token.content}
                    </span>
                  )
                })}
              </span>
            </Fragment>
          )
        })

        setHighlighted({ code, lang, name: languageInfo?.name, lines, style: { color: fg } })
      } catch (error) {
        console.error('Failed to highlight code:', error)
      }
    }

    void highlight()

    return () => {
      cancelled = true
    }
  }, [code, lang])

  return (
    <CodeBlock
      data-lang={lang}
      title={title ?? (highlighted?.lang === lang ? highlighted.name : undefined)}
      className='shiki'
      scrollAreaClassName={css({ '& > [data-slot=scroll-area-viewport]': { maxHeight: '[30rem]' } })}
      style={highlighted?.style}
      figureClassName={css({ marginBottom: '9', marginTop: '6' })}
    >
      {highlighted?.code === code && highlighted.lang === lang ? <code>{highlighted.lines}</code> : <code>{code}</code>}
    </CodeBlock>
  )
}
