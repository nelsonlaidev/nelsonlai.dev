import { Logo } from '@nelsonlaidev/ui/components/logo'
import { useTheme } from '@nelsonlaidev/ui/components/theme-provider'
import { ArrowUpRightIcon, MoonIcon, SunIcon } from 'lucide-react'

import { IconButton } from '@/components/icon-button'
import { SITE } from '@/lib/site'

const year = new Date().getUTCFullYear()

type MainLayoutProps = {
  children: React.ReactNode
}

export function MainLayout(props: MainLayoutProps) {
  const { children } = props
  const { toggleTheme } = useTheme()

  return (
    <>
      <header className='border-b'>
        <div className='mx-auto flex h-16 w-[min(84%,1000px)] items-center gap-5 sm:h-20 narrow:w-[90%]'>
          <a href='https://nelsonlai.dev' aria-label='Nelson Lai home' className='mr-auto'>
            <Logo className='block h-6 w-8.5' />
          </a>
          <a href='https://nelsonlai.dev' className='flex items-center gap-1 text-sm hover:underline'>
            nelsonlai.dev <ArrowUpRightIcon size={16} />
          </a>
          <IconButton aria-label='Toggle color theme' onClick={toggleTheme}>
            <SunIcon className='dark:hidden' />
            <MoonIcon className='hidden dark:block' />
          </IconButton>
        </div>
      </header>

      <main className='mx-auto w-[min(84%,1000px)] pt-[clamp(3rem,4.7vw,5rem)] pb-20 narrow:w-[90%] compact:pt-[2.4rem] compact:pb-12'>
        {children}
      </main>

      <footer className='mx-auto w-[min(84%,1000px)] border-t py-7 text-sm text-muted-foreground narrow:w-[90%]'>{`© ${year} ${SITE.name}`}</footer>
    </>
  )
}
