import './sandpack.css'

import type { SandpackFiles, SandpackTheme } from '@codesandbox/sandpack-react'

import {
  SandpackCodeEditor,
  SandpackLayout,
  SandpackPreview,
  SandpackProvider,
  UnstyledOpenInCodeSandboxButton,
  useActiveCode,
  useSandpack,
  useSandpackNavigation,
} from '@codesandbox/sandpack-react'
import { Button } from '@detent/ui/components/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@detent/ui/components/tooltip'
import { css, cx } from '@detent/ui/css'
import { button } from '@detent/ui/recipes'
import { token } from '@detent/ui/tokens'
import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  MaximizeIcon,
  MinimizeIcon,
  RotateCcwIcon,
  WrapTextIcon,
} from 'lucide-react'
import fileIcon from 'material-icon-theme/icons/file.svg?no-inline'
import { use, useEffect, useId, useRef, useState } from 'react'
import languageIcons from 'virtual:language-icons'

import { SiteControlsContext } from '@/components/main-layout'
import { useCopyFeedback } from '@/hooks/use-copy-feedback'
import { SANDPACK_BUNDLER_URL } from '@/lib/sandpack'
import { m } from '@/paraglide/messages'

import { canvasCounterFiles } from './examples/canvas-counter-files'

const theme: SandpackTheme = {
  colors: {
    surface1: '#fcfcfc',
    surface2: token.var('colors.surface'),
    surface3: token.var('colors.muted'),
    disabled: token.var('colors.muted-foreground'),
    base: token.var('colors.foreground'),
    clickable: token.var('colors.copy'),
    hover: token.var('colors.foreground'),
    accent: token.var('colors.signal-ink'),
    error: token.var('colors.destructive'),
    errorSurface: token.var('colors.panel'),
  },
  syntax: {
    plain: token.var('colors.foreground'),
    punctuation: token.var('colors.copy'),
    comment: { color: token.var('colors.muted-foreground'), fontStyle: 'italic' },
    keyword: token.var('colors.destructive'),
    definition: token.var('colors.chart-4'),
    property: token.var('colors.info'),
    tag: token.var('colors.positive'),
    static: token.var('colors.info'),
    string: token.var('colors.positive'),
  },
  font: {
    body: 'var(--font-sans)',
    mono: 'var(--font-mono)',
    size: '.8rem',
    lineHeight: '1.65',
  },
}

const darkTheme = { ...theme, colors: { ...theme.colors, surface1: '#101011' } }
const tool = css({
  boxSize: '11',
  sm: { boxSize: '[2.125rem]' },
  _pressed: { color: 'signal-ink', backgroundColor: 'muted' },
})
const minimumEditorShare = 35
const maximumEditorShare = 65

function SandboxPanels() {
  const layoutRef = useRef<HTMLDivElement>(null)
  const fullscreenButtonRef = useRef<HTMLButtonElement>(null)
  const tooltipLayerRef = useRef<HTMLDivElement>(null)
  const editorId = useId()
  const [editorShare, setEditorShare] = useState(57)
  const [wrapped, setWrapped] = useState(true)
  const [fullscreen, setFullscreen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const { code } = useActiveCode()
  const { sandpack } = useSandpack()
  const { refresh } = useSandpackNavigation()
  const { copy, copied, inputProps } = useCopyFeedback(m.blog_code_copied())
  const copyLabel = copied ? m.blog_code_copied() : m.common_aria_labels_copy_code()
  const full = fullscreen || expanded
  const fullscreenLabel = full ? m.video_exit() : m.video_enter()
  const tooltipContainer = full ? tooltipLayerRef : undefined
  const fileName = sandpack.activeFile.split('/').at(-1) ?? ''
  const multipleFiles = sandpack.visibleFiles.length > 1
  const fileIconSource = languageIcons.get(fileName.split('.').at(-1) ?? '') ?? fileIcon

  function resizeEditor(share: number) {
    setEditorShare(Math.max(minimumEditorShare, Math.min(maximumEditorShare, Math.round(share))))
  }

  useEffect(() => {
    const layout = layoutRef.current
    if (!layout) return

    function syncFullscreen() {
      setFullscreen(document.fullscreenElement === layout)
    }

    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen)
    }
  }, [])

  useEffect(() => {
    if (!expanded) return
    const layout = layoutRef.current
    if (!layout) return

    try {
      if (typeof layout.showPopover === 'function') layout.showPopover()
      else layout.removeAttribute('popover')
    } catch {
      // The fixed layout can fill the viewport when the top layer is unavailable.
      layout.removeAttribute('popover')
    }

    fullscreenButtonRef.current?.focus({ preventScroll: true })
  }, [expanded])

  async function toggleFullscreen() {
    const layout = layoutRef.current
    if (!layout) return

    if (document.fullscreenElement === layout) {
      await document.exitFullscreen()
      return
    }

    if (expanded) {
      setExpanded(false)
      return
    }

    try {
      if (typeof layout.requestFullscreen === 'function') {
        await layout.requestFullscreen()
        return
      }
    } catch {
      // Fullscreen can be denied inside an embedded browser.
    }

    setExpanded(true)
  }

  return (
    <SandpackLayout
      ref={layoutRef}
      popover={expanded ? 'auto' : undefined}
      data-sandbox-expanded={expanded ? '' : undefined}
      style={{ '--sandbox-editor-share': `${editorShare}%` }}
      onToggle={(event) => {
        if (event.newState === 'closed') setExpanded(false)
      }}
      onKeyDown={(event) => {
        if (expanded && event.key === 'Escape') setExpanded(false)
      }}
    >
      <div ref={tooltipLayerRef} className={css({ inset: '0', position: 'absolute', pointerEvents: 'none' })} />
      <div id={editorId} data-sandbox-pane=''>
        <div data-sandbox-bar=''>
          <span
            className={css({
              display: 'flex',
              gap: '2',
              alignItems: 'center',
              minWidth: '0',
              color: 'foreground',
              fontFamily: 'mono',
              fontSize: 'xs',
              lineHeight: 'xs',
            })}
          >
            {!multipleFiles && <img alt='' className={css({ flexShrink: '0', boxSize: '4' })} src={fileIconSource} />}
            <span className={css({ truncate: true })}>{multipleFiles ? m.blog_sandbox_code() : fileName}</span>
          </span>
          <div className={css({ display: 'flex', alignItems: 'center' })}>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    aria-label={m.blog_wrap_code()}
                    aria-pressed={wrapped}
                    className={tool}
                    size='icon-sm'
                    variant='ghost'
                    onClick={() => {
                      setWrapped(!wrapped)
                    }}
                  />
                }
              >
                <WrapTextIcon aria-hidden='true' />
              </TooltipTrigger>
              <TooltipContent container={tooltipContainer}>{m.blog_wrap_code()}</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    aria-label={copyLabel}
                    className={tool}
                    size='icon-sm'
                    variant='ghost'
                    {...inputProps}
                    onClick={() => {
                      void copy(code)
                    }}
                  />
                }
              >
                {copied ? (
                  <CheckIcon aria-hidden='true' className={css({ color: 'positive' })} />
                ) : (
                  <CopyIcon aria-hidden='true' />
                )}
              </TooltipTrigger>
              <TooltipContent container={tooltipContainer}>{copyLabel}</TooltipContent>
            </Tooltip>
          </div>
        </div>
        <SandpackCodeEditor showLineNumbers showInlineErrors wrapContent={wrapped} />
      </div>
      {/* A focusable window splitter needs widget semantics and keyboard input. */}
      {/* oxlint-disable jsx-a11y/prefer-tag-over-role */}
      <div
        role='separator'
        tabIndex={0}
        aria-label={m.blog_sandbox_resize()}
        aria-controls={editorId}
        aria-orientation='vertical'
        aria-valuemin={minimumEditorShare}
        aria-valuemax={maximumEditorShare}
        aria-valuenow={editorShare}
        aria-valuetext={`${editorShare}%`}
        title={m.blog_sandbox_resize()}
        data-sandbox-divider=''
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return
          event.currentTarget.focus({ preventScroll: true })
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
          const bounds = layoutRef.current?.getBoundingClientRect()
          if (bounds?.width) resizeEditor(((event.clientX - bounds.left) / bounds.width) * 100)
        }}
        onKeyDown={(event) => {
          switch (event.key) {
            case 'ArrowLeft': {
              resizeEditor(editorShare - 3)
              break
            }
            case 'ArrowRight': {
              resizeEditor(editorShare + 3)
              break
            }
            case 'Home': {
              resizeEditor(minimumEditorShare)
              break
            }
            case 'End': {
              resizeEditor(maximumEditorShare)
              break
            }
            default: {
              return
            }
          }
          event.preventDefault()
        }}
      />
      {/* oxlint-enable jsx-a11y/prefer-tag-over-role */}
      <div data-sandbox-pane=''>
        <div data-sandbox-bar=''>
          <span
            className={css({
              display: 'flex',
              gap: '2.5',
              alignItems: 'center',
              minWidth: '0',
              color: 'foreground',
              fontSize: 'xs',
              fontWeight: 'medium',
              lineHeight: 'xs',
            })}
          >
            <span
              aria-hidden='true'
              className={css({ borderRadius: 'full', width: '0.5', height: '2.5', backgroundColor: 'signal' })}
            />
            {m.blog_sandbox_preview()}
          </span>
          <div className={css({ display: 'flex', alignItems: 'center' })}>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    aria-label={m.blog_sandbox_reload()}
                    className={tool}
                    size='icon-sm'
                    variant='ghost'
                    disabled={sandpack.status !== 'running'}
                    onClick={() => {
                      refresh()
                    }}
                  />
                }
              >
                <RotateCcwIcon aria-hidden='true' />
              </TooltipTrigger>
              <TooltipContent container={tooltipContainer}>{m.blog_sandbox_reload()}</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    ref={fullscreenButtonRef}
                    aria-label={fullscreenLabel}
                    className={tool}
                    size='icon-sm'
                    variant='ghost'
                    onClick={toggleFullscreen}
                  />
                }
              >
                {full ? <MinimizeIcon aria-hidden='true' /> : <MaximizeIcon aria-hidden='true' />}
              </TooltipTrigger>
              <TooltipContent container={tooltipContainer}>{fullscreenLabel}</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger render={<span className={css({ display: 'inline-flex' })} />}>
                <UnstyledOpenInCodeSandboxButton
                  aria-label={m.blog_sandbox_open()}
                  className={cx(button({ size: 'icon-sm', variant: 'ghost' }), tool)}
                  title=''
                >
                  <ExternalLinkIcon aria-hidden='true' />
                </UnstyledOpenInCodeSandboxButton>
              </TooltipTrigger>
              <TooltipContent container={tooltipContainer}>{m.blog_sandbox_open()}</TooltipContent>
            </Tooltip>
          </div>
        </div>
        <SandpackPreview showRefreshButton={false} showOpenInCodeSandbox={false} />
      </div>
    </SandpackLayout>
  )
}

type SandboxProps =
  | { example: 'canvas-counter'; template?: never; files?: never }
  | { example?: never; template?: 'react' | 'react-ts'; files: SandpackFiles }

export default function MdxSandpack(props: SandboxProps) {
  const { example, files, template = 'react-ts' } = props
  const dark = use(SiteControlsContext)?.dark

  return (
    <figure className={cx('not-prose', css({ minWidth: '0', marginBlock: '7' }))} data-mdx-sandbox=''>
      <SandpackProvider
        template={template}
        theme={dark ? darkTheme : theme}
        files={example === 'canvas-counter' ? canvasCounterFiles : files}
        options={{ bundlerURL: SANDPACK_BUNDLER_URL }}
      >
        <SandboxPanels />
      </SandpackProvider>
    </figure>
  )
}
