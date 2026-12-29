import type { MDXComponents } from 'mdx/types'

import { useMDXComponent } from '@content-collections/mdx/react'
import { cn } from '@nelsonlaidev/ui/cn'
import { CatchBoundary } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

import { m } from '@/paraglide/messages'

import { CodeBlock } from './code-block'
import { Heading } from './heading'
import { LinkCard } from './link-card'
import { MdxGallery } from './mdx-gallery'
import { MdxImage } from './mdx-image'
import { MdxLink } from './mdx-link'
import { SocialLinks } from './social-links'
import { Table } from './table'
import { TreeView } from './tree-view'
import { Video } from './video'

type MdxProps = {
  code: string
  className?: string
  components?: MDXComponents
  unstyled?: boolean
}

type MdxHeadingProps = Omit<React.ComponentProps<typeof Heading>, 'as'>

const InstrumentLab = lazy(async () => import('./instrument-lab'))
const Sandpack = lazy(async () => import('./sandpack'))

const MDX_COMPONENTS = {
  h2: (props: MdxHeadingProps) => <Heading as='h2' {...props} />,
  h3: (props: MdxHeadingProps) => <Heading as='h3' {...props} />,
  h4: (props: MdxHeadingProps) => <Heading as='h4' {...props} />,
  h5: (props: MdxHeadingProps) => <Heading as='h5' {...props} />,
  h6: (props: MdxHeadingProps) => <Heading as='h6' {...props} />,
  a: MdxLink,
  pre: CodeBlock,
  Image: MdxImage,
  SocialLinks,
  Table,
  TreeView,
  Video,
  LinkCard,
  Sandpack: (props: React.ComponentProps<typeof Sandpack>) => (
    <CatchBoundary
      getResetKey={() => 'embed'}
      errorComponent={() => <p role='alert'>{m.error_something_went_wrong()}</p>}
    >
      <Suspense
        fallback={
          <div className='@container my-7 rounded-panel border border-edge bg-panel'>
            <div className='h-114 @max-[35rem]:h-172' />
          </div>
        }
      >
        <Sandpack {...props} />
      </Suspense>
    </CatchBoundary>
  ),
  InstrumentLab: (props: React.ComponentProps<typeof InstrumentLab>) => (
    <CatchBoundary
      getResetKey={() => 'embed'}
      errorComponent={() => <p role='alert'>{m.error_something_went_wrong()}</p>}
    >
      <Suspense
        fallback={<div className='my-7 aspect-3/2 animate-pulse rounded-xl bg-panel motion-reduce:animate-none' />}
      >
        <InstrumentLab {...props} />
      </Suspense>
    </CatchBoundary>
  ),
}

export function Mdx(props: MdxProps) {
  const { code, className, components, unstyled = false } = props
  const Content = useMDXComponent(code)

  return (
    <div className={cn(!unstyled && 'prose w-full', className)}>
      <MdxGallery key={code}>
        <Content components={{ ...MDX_COMPONENTS, ...components }} />
      </MdxGallery>
    </div>
  )
}
