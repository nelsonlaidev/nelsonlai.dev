import { Button } from '@detent/ui/components/button'
import { DialogTrigger } from '@detent/ui/components/dialog'

import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { m } from '@/paraglide/messages'

export function SignIn() {
  return (
    <DialogTrigger
      handle={signInDialogHandle}
      render={<Button type='button' variant='ghost' className='px-1 text-link hover:text-foreground' />}
    >
      {m.common_sign_in()}
    </DialogTrigger>
  )
}
