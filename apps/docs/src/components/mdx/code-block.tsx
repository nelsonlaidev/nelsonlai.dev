import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { buttonVariants } from '@nelsonlaidev/ui/components/button-styles'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@nelsonlaidev/ui/components/tabs'
import { useCopyButton } from 'fumadocs-ui/utils/use-copy-button'
import { ArrowUpRightIcon, CheckIcon, CodeXmlIcon, CopyIcon, RotateCcwIcon, SmartphoneIcon } from 'lucide-react'
import { Suspense, useRef, useState } from 'react'

import { getExampleName } from '@/lib/navigation'

import { examples } from './examples'

type CopyButtonProps = {
  source: React.RefObject<HTMLElement | null>
}

function CopyButton(props: CopyButtonProps) {
  const { source } = props

  const [message, setMessage] = useState('')

  const [feedback, onCopy] = useCopyButton(async () => {
    const code = source.current?.textContent

    if (!code) return

    try {
      await navigator.clipboard.writeText(code)
      setMessage('Copied')
    } catch {
      setMessage('Select the code to copy it')
    }
  })

  return (
    <div className='relative'>
      <Button variant='ghost' size='icon-sm' aria-label='Copy code' title='Copy code' onClick={onCopy}>
        {feedback && message === 'Copied' ? <CheckIcon /> : <CopyIcon />}
      </Button>
      <output className='absolute top-full right-0 z-10 rounded-md bg-primary px-2 py-1 text-xs whitespace-nowrap text-primary-foreground empty:hidden'>
        {feedback && message}
      </output>
    </div>
  )
}

type CodeBlockProps = React.ComponentProps<'pre'>

export function CodeBlock(props: CodeBlockProps) {
  const { children, className, tabIndex, title } = props

  const sourceRef = useRef<HTMLPreElement>(null)
  const [revision, setRevision] = useState(0)

  // Fumadocs forwards each include's title to the highlighted code block.
  const name = title?.endsWith('.tsx') ? getExampleName(title) : undefined
  const Example = name && examples.get(name)

  if (name && !Example) throw new Error(`Unknown example: ${name}`)

  const code = (
    <pre
      ref={sourceRef}
      tabIndex={tabIndex}
      className={cn('max-h-112 overflow-auto py-5 text-sm leading-6', className)}
    >
      {children}
    </pre>
  )

  if (!Example) {
    return (
      <div className='not-prose relative my-5 rounded-panel border bg-surface pr-12'>
        <div className='absolute top-2 right-2 rounded-lg bg-surface'>
          <CopyButton source={sourceRef} />
        </div>
        {code}
      </div>
    )
  }

  const previewUrl = `/preview/${name}`

  return (
    <Tabs defaultValue='preview' className='not-prose my-6 gap-0 rounded-panel border bg-panel'>
      <div className='flex items-center justify-between border-b px-2 py-1 sm:px-3'>
        <TabsList variant='line' aria-label={`${name} example`} className='gap-0 p-0'>
          <TabsTrigger value='preview' className='px-2.5'>
            Preview
          </TabsTrigger>
          <TabsTrigger value='code' className='px-2.5'>
            <CodeXmlIcon aria-hidden='true' className='hidden sm:block' />
            Code
          </TabsTrigger>
          <TabsTrigger value='narrow' aria-label='320px narrow preview' title='Narrow preview' className='px-2'>
            <SmartphoneIcon aria-hidden='true' />
            <span className='hidden sm:inline'>320px</span>
          </TabsTrigger>
        </TabsList>
        <div className='flex items-center gap-0.5 text-muted-foreground'>
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label='Reset example'
            title='Reset example'
            onClick={() => {
              setRevision(revision + 1)
            }}
          >
            <RotateCcwIcon />
          </Button>
          <CopyButton source={sourceRef} />
          <a
            href={previewUrl}
            target='_blank'
            rel='noreferrer'
            aria-label='Open example in a new tab'
            title='Open example in a new tab'
            className={cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }))}
          >
            <ArrowUpRightIcon />
          </a>
        </div>
      </div>
      <TabsContent
        value='preview'
        keepMounted
        className={cn(
          'flex min-h-48 items-center justify-center rounded-t-none rounded-b-panel bg-background bg-canvas bg-size-[16px_16px] bg-center',
          name !== 'button' && 'px-4 py-10 sm:px-8',
        )}
      >
        <Suspense fallback={<Spinner aria-label='Loading example' />}>
          <Example key={revision} />
        </Suspense>
      </TabsContent>
      <TabsContent value='narrow' className='rounded-t-none rounded-b-panel bg-surface'>
        {/* These first-party examples run the same modules as the inline preview and share its theme storage. */}
        {/* oxlint-disable-next-line @eslint-react/dom-no-missing-iframe-sandbox */}
        <iframe
          key={revision}
          src={previewUrl}
          title={`${name} narrow preview`}
          className='mx-auto h-[min(65dvh,36rem)] w-80 max-w-full ring-1 ring-border'
        />
      </TabsContent>
      <TabsContent value='code' keepMounted className='rounded-t-none rounded-b-panel bg-surface'>
        {code}
      </TabsContent>
    </Tabs>
  )
}
