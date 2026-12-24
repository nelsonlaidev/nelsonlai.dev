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
} from '@detent/ui/components/alert-dialog'
import { Button } from '@detent/ui/components/button'
import { Spinner } from '@detent/ui/components/spinner'
import { toast } from '@detent/ui/components/toast'
import { css } from '@detent/ui/css'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useHydrated } from '@tanstack/react-router'
import { useState } from 'react'

import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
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

  const mutation = useMutation(
    orpc.guestbook.delete.mutationOptions({
      onSuccess: async () => {
        setOpen(false)
        await queryClient.invalidateQueries({ queryKey: orpc.guestbook.key() })
        toast.add({ type: 'success', title: m.success_message_deleted() })
      },
      onError: (error) => {
        toast.add({ type: 'error', title: getMutationErrorMessage(error, m.error_delete_message_failed()) })
      },
    }),
  )

  const pending = reply?.pending ?? mutation.isPending

  return (
    <div className={css({ marginLeft: 'auto' })}>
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
