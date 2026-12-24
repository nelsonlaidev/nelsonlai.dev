import { Button } from '@detent/ui/components/button'
import { DialogTrigger } from '@detent/ui/components/dialog'
import { css } from '@detent/ui/css'

import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { m } from '@/paraglide/messages'

export function SignIn() {
  return (
    <DialogTrigger
      handle={signInDialogHandle}
      render={
        <Button
          type='button'
          variant='ghost'
          className={css({ paddingInline: '1', color: 'copy', _hover: { color: 'foreground' } })}
        />
      }
    >
      {m.common_sign_in()}
    </DialogTrigger>
  )
}
