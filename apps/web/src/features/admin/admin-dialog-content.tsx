import { DialogClose, DialogContent, DialogTitle } from '@detent/ui/components/dialog'
import { css } from '@detent/ui/css'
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
      className={css(
        {
          display: 'block',
          translate: 'none',
          fontSize: 'admin.lg',
          letterSpacing: 'interface',
          lineHeight: 'compact',
          backgroundColor: 'background',
          boxShadow: 'modal',
          overscrollBehavior: 'contain',
          overflowWrap: 'anywhere',
          overflowY: 'auto',
        },
        drawer
          ? {
              insetBlock: '0',
              left: 'auto',
              right: '0',
              borderBlockWidth: '0px',
              borderLeftWidth: '1px',
              borderRightWidth: '0px',
              borderRadius: 'none',
              maxWidth: '[29.0625rem]',
              height: '[100dvh]',
              maxHeight: '[100dvh]',
              padding: '5.5',
              sm: { padding: '6' },
            }
          : {
              insetBlock: '0',
              insetInline: '0',
              borderBlockWidth: '1px',
              borderInlineWidth: '1px',
              borderRadius: 'dialog',
              maxWidth: '[calc(100% - 36px)]',
              width: '[min(420px, 92vw)]',
              height: 'fit',
              maxHeight: '[80dvh]',
              margin: 'auto',
              padding: '[1.5625rem]',
              sm: { padding: '6' },
            },
      )}
    >
      <div
        className={css({
          display: 'flex',
          gap: '5',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '3.75',
        })}
      >
        <DialogTitle
          className={css({ fontSize: '[22px]', fontWeight: '[610]', letterSpacing: '[-.048em]', lineHeight: '[1.2]' })}
        >
          {title}
        </DialogTitle>
        <DialogClose
          aria-label={m.common_labels_close()}
          className={css({
            display: 'grid',
            flexShrink: '0',
            borderRadius: 'control',
            boxSize: '9',
            placeItems: 'center',
            _hover: { backgroundColor: 'sidebar-accent' },
          })}
        >
          <XIcon aria-hidden='true' className={css({ boxSize: '4.75' })} />
        </DialogClose>
      </div>

      {children}
    </DialogContent>
  )
}
