import { DialogClose, DialogContent, DialogTitle } from '@detent/ui/components/dialog'
import { cn } from 'cn'
import { XIcon } from 'lucide-react'

import { m } from '@/paraglide/messages'

type AdminDialogContentProps = {
  title: string
  drawer?: boolean
  children: React.ReactNode
}

export function AdminDialogContent(props: AdminDialogContentProps) {
  const { title, drawer, children } = props

  return (
    <DialogContent
      id={drawer ? 'directory-detail' : undefined}
      showCloseButton={false}
      className={cn(
        'block translate-none overflow-y-auto overscroll-contain bg-background text-[15px] leading-[1.45] tracking-[-.018em] wrap-anywhere ring-0',
        drawer
          ? 'inset-y-0! right-0 left-auto! h-dvh max-h-dvh max-w-116.25! rounded-none border-0 border-l p-7.75 max-[701px]:p-5.5'
          : 'inset-0 m-auto h-fit max-h-[80dvh] w-[min(420px,92vw)] max-w-[calc(100%-36px)]! rounded-[20px] border p-6.25',
      )}
    >
      <div className='mb-3.75 flex items-center justify-between gap-5'>
        <DialogTitle className='text-[22px] leading-[1.2] font-[610] tracking-[-.048em]'>{title}</DialogTitle>
        <DialogClose
          aria-label={m.common_labels_close()}
          className='grid size-9 shrink-0 place-items-center rounded-[9px] hover:bg-sidebar-accent'
        >
          <XIcon aria-hidden='true' className='size-4.75' />
        </DialogClose>
      </div>

      {children}
    </DialogContent>
  )
}
