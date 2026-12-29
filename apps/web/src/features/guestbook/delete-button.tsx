import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@nelsonlaidev/ui/components/alert-dialog'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useHydrated } from '@tanstack/react-router'
import { use, useState } from 'react'

import { ReplyDraftContext } from '@/components/reply-drafts'
import { getRequestErrorMessage } from '@/lib/get-request-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

type DeleteButtonProps = {
  id: string
  reply?: { pending: boolean; remove: () => void }
}

export function DeleteButton(props: DeleteButtonProps) {
  const { id, reply } = props
  const hydrated = useHydrated()
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const drafts = use(ReplyDraftContext)

  const mutation = useMutation(
    orpc.guestbook.delete.mutationOptions({
      onSuccess: async () => {
        drafts?.discard(id)
        setOpen(false)
        void queryClient.invalidateQueries({ queryKey: orpc.admin.key() })
        await queryClient.invalidateQueries({ queryKey: orpc.guestbook.key() })
        toast.add({ type: 'success', title: m.success_message_deleted() })
      },
      onError: (error) => {
        toast.add({ type: 'error', title: getRequestErrorMessage(error, m.error_delete_message_failed()) })
      },
    }),
  )

  const pending = reply?.pending ?? mutation.isPending

  return (
    <div className='ml-auto'>
      <AlertDialog
        open={open}
        onOpenChange={(nextOpen, details) => {
          if (pending) {
            details.cancel()
            return
          }
          setOpen(nextOpen)
        }}
      >
        <AlertDialogTrigger render={<Button variant='ghost' size='sm' />} disabled={!hydrated || pending}>
          {m.common_delete()}
        </AlertDialogTrigger>
        <AlertDialogContent aria-busy={pending}>
          <AlertDialogHeader>
            <AlertDialogTitle>{m.common_dialogs_delete_message_title()}</AlertDialogTitle>
            <AlertDialogDescription>{m.common_dialogs_delete_message_description()}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>{m.common_cancel()}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pending) return
                if (reply) reply.remove()
                else mutation.mutate({ id })
              }}
              variant='destructive'
              disabled={pending}
            >
              {pending && <Spinner aria-hidden='true' data-icon='inline-start' />}
              {m.common_delete()}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
