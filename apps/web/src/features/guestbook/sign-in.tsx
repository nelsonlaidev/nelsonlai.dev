import { Button } from '@nelsonlaidev/ui/components/button'
import { DialogTrigger } from '@nelsonlaidev/ui/components/dialog'

import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { m } from '@/paraglide/messages'

export function SignIn() {
  return (
    <DialogTrigger
      handle={signInDialogHandle}
      render={<Button type='button' variant='ghost' className='px-1 aria-expanded:text-copy' />}
    >
      {m.common_sign_in()}
    </DialogTrigger>
  )
}
