import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@nelsonlaidev/ui/components/alert-dialog'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { use } from 'react'

import { ReplyDraftContext } from '@/components/reply-drafts'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { invalidatePostComments } from './comments.queries'

type DeleteCommentProps = {
  slug: string
  id: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteComment(props: DeleteCommentProps) {
  const { slug, id, open, onOpenChange } = props
  const drafts = use(ReplyDraftContext)
  const queryClient = useQueryClient()
  const mutation = useMutation(
    orpc.comments.delete.mutationOptions({
      onSuccess: async () => {
        drafts?.discard(id)
        onOpenChange(false)
        await invalidatePostComments(queryClient, slug)
        toast.add({ type: 'success', title: m.success_comment_deleted() })
      },
      onError: (error) => {
        toast.add({ type: 'error', title: getMutationErrorMessage(error, m.error_delete_comment_failed()) })
      },
    }),
  )

  return (
    <AlertDialog
      open={open}
      onOpenChange={(value, details) => {
        if (mutation.isPending) {
          details.cancel()
          return
        }
        onOpenChange(value)
      }}
    >
      <AlertDialogContent aria-busy={mutation.isPending}>
        <AlertDialogHeader>
          <AlertDialogTitle>{m.common_dialogs_delete_comment_title()}</AlertDialogTitle>
          <AlertDialogDescription>{m.common_dialogs_delete_comment_description()}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>{m.common_cancel()}</AlertDialogCancel>
          <AlertDialogAction
            variant='destructive'
            disabled={mutation.isPending}
            onClick={() => {
              if (!mutation.isPending) mutation.mutate({ id })
            }}
          >
            {mutation.isPending && <Spinner aria-hidden='true' data-icon='inline-start' />}
            {m.common_delete()}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
