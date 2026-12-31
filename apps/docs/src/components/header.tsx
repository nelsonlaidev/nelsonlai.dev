import { SiGithub } from '@icons-pack/react-simple-icons'
import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { buttonVariants } from '@nelsonlaidev/ui/components/button-styles'
import { DialogTrigger } from '@nelsonlaidev/ui/components/dialog'
import { Link } from '@tanstack/react-router'
import { useSearchContext } from 'fumadocs-ui/contexts/search'
import { useTheme } from 'fumadocs-ui/provider/base'
import { MoonIcon, SearchIcon, SunIcon } from 'lucide-react'

import { SITE } from '@/lib/site'

type HeaderProps = {
  isHome: boolean
}

export function Header(props: HeaderProps) {
  const { isHome } = props

  const { dialogHandle } = useSearchContext()
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <header className='sticky top-0 z-30 border-b bg-background/95 backdrop-blur-xl'>
      <a href='#content' className='sr-only bg-panel p-3 focus:not-sr-only focus:absolute'>
        Skip to content
      </a>
      <div className='mx-auto flex h-16 w-[90%] max-w-7xl items-center gap-1 sm:h-18 sm:gap-3'>
        <Link
          to='/$'
          params={{ _splat: '' }}
          className={cn('mr-auto -ml-1 grid size-10 shrink-0 place-items-center rounded-lg', isHome && 'lg:mr-4')}
          aria-label={`${SITE.name} home`}
        >
          <svg width='32' height='32' aria-hidden='true'>
            <use href='/detent.svg#detent' />
          </svg>
        </Link>
        {isHome && (
          <nav aria-label='Guides' className='mr-auto hidden items-center gap-6 text-sm font-medium text-copy lg:flex'>
            <Link to='/$' params={{ _splat: 'installation' }} className='hover:text-foreground'>
              Installation
            </Link>
            <Link to='/$' params={{ _splat: 'foundations' }} className='hover:text-foreground'>
              Foundations
            </Link>
            <a href='#components' className='hover:text-foreground'>
              Components
            </a>
          </nav>
        )}
        <DialogTrigger
          handle={dialogHandle}
          render={
            <Button
              variant='ghost'
              className='text-copy sm:w-64 sm:justify-start sm:border-border sm:bg-surface sm:text-muted-foreground'
            />
          }
          aria-keyshortcuts='Meta+K Control+K'
        >
          <SearchIcon aria-hidden='true' />
          <span className='hidden sm:inline'>Search docs</span>
          <kbd className='ml-auto hidden font-mono text-xs sm:block'>⌘ K</kbd>
          <span className='sm:hidden'>
            <span className='sr-only'>Search </span>Docs
          </span>
        </DialogTrigger>
        <div className='flex items-center sm:gap-1'>
          <a
            href={`${SITE.repository}/tree/main/packages/ui`}
            aria-label='GitHub'
            title='GitHub'
            className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }))}
          >
            <SiGithub aria-hidden='true' className='size-4.5' />
          </a>
          <Button
            size='icon'
            variant='ghost'
            aria-label='Toggle color theme'
            title='Toggle color theme'
            onClick={() => {
              setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
            }}
          >
            <MoonIcon className='size-4.5 dark:hidden' />
            <SunIcon className='hidden size-4.5 dark:block' />
          </Button>
        </div>
      </div>
    </header>
  )
}
