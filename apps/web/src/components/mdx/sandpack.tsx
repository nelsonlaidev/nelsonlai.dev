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
import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { buttonVariants } from '@nelsonlaidev/ui/components/button-styles'
import { useTheme } from '@nelsonlaidev/ui/components/theme-provider'
import { Tooltip, TooltipContent, TooltipTrigger } from '@nelsonlaidev/ui/components/tooltip'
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
import { useEffect, useId, useRef, useState } from 'react'
import languageIcons from 'virtual:language-icons'

import { useCopyFeedback } from '@/hooks/use-copy-feedback'
import { SANDPACK_BUNDLER_URL } from '@/lib/sandpack'
import { m } from '@/paraglide/messages'

import { canvasCounterFiles } from './examples/canvas-counter-files'
import { useFullscreenFallback } from './use-fullscreen-fallback'

const theme: SandpackTheme = {
  colors: {
    surface1: '#fcfcfc',
    surface2: 'var(--surface)',
    surface3: 'var(--muted)',
    disabled: 'var(--muted-foreground)',
    base: 'var(--foreground)',
    clickable: 'var(--copy)',
    hover: 'var(--foreground)',
    accent: 'var(--signal-ink)',
    error: 'var(--destructive)',
    errorSurface: 'var(--panel)',
  },
  syntax: {
    plain: 'var(--foreground)',
    punctuation: 'var(--copy)',
    comment: { color: 'var(--muted-foreground)', fontStyle: 'italic' },
    keyword: 'var(--destructive)',
    definition: 'var(--chart-4)',
    property: 'var(--info)',
    tag: 'var(--positive)',
    static: 'var(--info)',
    string: 'var(--positive)',
  },
  font: {
    body: 'var(--font-sans)',
    mono: 'var(--font-mono)',
    size: '.8rem',
    lineHeight: '1.65',
  },
}

const darkTheme = { ...theme, colors: { ...theme.colors, surface1: '#101011' } }
const minimumEditorShare = 35
const maximumEditorShare = 65

type EditorSplitterProps = {
  layoutRef: React.RefObject<HTMLDivElement | null>
  editorId: string
  editorShare: number
  onChange: (share: number) => void
}

function EditorSplitter(props: EditorSplitterProps) {
  const { layoutRef, editorId, editorShare, onChange } = props

  function resizeEditor(share: number) {
    onChange(Math.max(minimumEditorShare, Math.min(maximumEditorShare, Math.round(share))))
  }

  return (
    <div
      // A focusable window splitter needs widget semantics and keyboard input.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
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
        const positions: Record<string, number> = {
          ArrowLeft: editorShare - 3,
          ArrowRight: editorShare + 3,
          Home: minimumEditorShare,
          End: maximumEditorShare,
        }
        const position = positions[event.key]
        if (position === undefined) return

        event.preventDefault()
        resizeEditor(position)
      }}
    />
  )
}

function SandboxPanels() {
  const layoutRef = useRef<HTMLDivElement>(null)
  const tooltipLayerRef = useRef<HTMLDivElement>(null)
  const editorId = useId()
  const [editorShare, setEditorShare] = useState(57)
  const [wrapped, setWrapped] = useState(true)
  const [fullscreen, setFullscreen] = useState(false)
  const { expanded, setExpanded, fullscreenButtonRef, popoverProps } = useFullscreenFallback(layoutRef)
  const { code } = useActiveCode()
  const { sandpack } = useSandpack()
  const { refresh } = useSandpackNavigation()
  const { copy, copied, inputProps } = useCopyFeedback(m.blog_code_copied(), exitFullscreen)
  const copyLabel = copied ? m.blog_code_copied() : m.common_aria_labels_copy_code()
  const fillsScreen = fullscreen || expanded
  const fullscreenLabel = fillsScreen ? m.video_exit() : m.video_enter()
  const tooltipContainer = fillsScreen ? tooltipLayerRef : undefined
  const fileName = sandpack.activeFile.split('/').at(-1) ?? ''
  const multipleFiles = sandpack.visibleFiles.length > 1
  const fileIconSource = languageIcons.get(fileName.split('.').at(-1) ?? '') ?? fileIcon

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

  async function exitFullscreen() {
    setExpanded(false)
    if (document.fullscreenElement && document.fullscreenElement === layoutRef.current) await document.exitFullscreen()
  }

  async function toggleFullscreen() {
    const layout = layoutRef.current
    if (!layout) return

    if (document.fullscreenElement === layout || expanded) return exitFullscreen()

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
      {...popoverProps}
      data-sandbox-expanded={expanded ? '' : undefined}
      style={{ '--sandbox-editor-share': `${editorShare}%` }}
      onKeyDown={(event) => {
        if (expanded && event.key === 'Escape') setExpanded(false)
      }}
    >
      <div ref={tooltipLayerRef} className='pointer-events-none absolute inset-0' />
      <div id={editorId} data-sandbox-pane=''>
        <div data-sandbox-bar=''>
          <span className='flex min-w-0 items-center gap-2 font-mono text-xs text-foreground'>
            {!multipleFiles && <img alt='' className='size-4 shrink-0' src={fileIconSource} />}
            <span className='truncate'>{multipleFiles ? m.blog_sandbox_code() : fileName}</span>
          </span>
          <div className='flex items-center'>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    aria-label={m.blog_wrap_code()}
                    aria-pressed={wrapped}
                    className='size-11 aria-pressed:bg-muted aria-pressed:text-signal-ink sm:size-8.5'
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
                    className='size-11 aria-pressed:bg-muted aria-pressed:text-signal-ink sm:size-8.5'
                    size='icon-sm'
                    variant='ghost'
                    {...inputProps}
                    onClick={() => {
                      void copy(code)
                    }}
                  />
                }
              >
                {copied ? <CheckIcon aria-hidden='true' className='text-positive' /> : <CopyIcon aria-hidden='true' />}
              </TooltipTrigger>
              <TooltipContent container={tooltipContainer}>{copyLabel}</TooltipContent>
            </Tooltip>
          </div>
        </div>
        <SandpackCodeEditor showLineNumbers showInlineErrors wrapContent={wrapped} />
      </div>
      <EditorSplitter layoutRef={layoutRef} editorId={editorId} editorShare={editorShare} onChange={setEditorShare} />
      <div data-sandbox-pane=''>
        <div data-sandbox-bar=''>
          <span className='flex min-w-0 items-center gap-2.5 text-xs font-medium text-foreground'>
            <span aria-hidden='true' className='h-2.5 w-0.5 rounded-full bg-signal' />
            {m.blog_sandbox_preview()}
          </span>
          <div className='flex items-center'>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    aria-label={m.blog_sandbox_reload()}
                    className='size-11 aria-pressed:bg-muted aria-pressed:text-signal-ink sm:size-8.5'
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
                    className='size-11 aria-pressed:bg-muted aria-pressed:text-signal-ink sm:size-8.5'
                    size='icon-sm'
                    variant='ghost'
                    onClick={toggleFullscreen}
                  />
                }
              >
                {fillsScreen ? <MinimizeIcon aria-hidden='true' /> : <MaximizeIcon aria-hidden='true' />}
              </TooltipTrigger>
              <TooltipContent container={tooltipContainer}>{fullscreenLabel}</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger render={<span className='inline-flex' />}>
                <UnstyledOpenInCodeSandboxButton
                  aria-label={m.blog_sandbox_open()}
                  className={cn(
                    buttonVariants({ size: 'icon-sm', variant: 'ghost' }),
                    'size-11 aria-pressed:bg-muted aria-pressed:text-signal-ink sm:size-8.5',
                  )}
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
  const dark = useTheme().resolvedTheme === 'dark'

  return (
    <figure className='not-prose my-7 min-w-0' data-mdx-sandbox=''>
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
