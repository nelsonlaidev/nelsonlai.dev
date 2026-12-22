import { Link } from '@tanstack/react-router'
import { PanelTopIcon } from 'lucide-react'

import { m } from '@/paraglide/messages'

type AdminPageHeaderProps = {
  title: string
  description: string
}

export function AdminPageHeader(props: AdminPageHeaderProps) {
  const { title, description } = props

  return (
    <div className='mb-[clamp(34px,3.3vw,55px)] flex min-h-8.5 items-center justify-between gap-5 has-[+[data-directory]]:mb-[clamp(30px,3vw,50px)] max-[701px]:mb-7 max-[701px]:flex-wrap max-[701px]:gap-2.5 max-[541px]:has-[+[data-directory]]:mb-1.25 max-[541px]:has-[+[data-directory]]:min-h-0 max-[386px]:min-h-0 max-[386px]:gap-2'>
      <h1 className='text-[clamp(39px,3.54vw,56px)] leading-[1.08] font-[620] tracking-[-.058em] wrap-anywhere max-[701px]:text-[clamp(27px,7.9vw,37px)]'>
        {title}
      </h1>
      <p className='sr-only'>{description}</p>
      <Link
        to='/'
        className='inline-flex h-9.5 shrink-0 items-center gap-2.25 rounded-[9px] border bg-background px-3.5 text-[14px] font-[500] shadow-[0_1px_2px_#0000000d,inset_0_1px_#ffffff15] hover:bg-muted hover:shadow-[0_2px_4px_#0001] max-[701px]:h-8.25 max-[701px]:gap-1.25 max-[701px]:px-2.25 max-[701px]:text-[13px]'
      >
        {m.admin_site()} <PanelTopIcon aria-hidden='true' className='size-4' />
      </Link>
    </div>
  )
}
