import { m } from '@/paraglide/messages'

export function getTextFieldErrors(errors: readonly unknown[], messages: { empty: string; tooLong: string }) {
  return errors.map((error) => {
    const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : undefined
    if (code === 'too_small') return { message: messages.empty }
    if (code === 'too_big') return { message: messages.tooLong }
    return { message: m.error_something_went_wrong() }
  })
}
