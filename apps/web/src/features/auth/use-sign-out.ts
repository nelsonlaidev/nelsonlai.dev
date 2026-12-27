import { authClient } from '@nelsonlaidev/auth/client'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { useEffect, useRef, useState } from 'react'

import { m } from '@/paraglide/messages'

const noticeKey = 'nl.sign-out'

export function SignOutNotice() {
  useEffect(() => {
    try {
      const reason = sessionStorage.getItem(noticeKey)
      sessionStorage.removeItem(noticeKey)
      if (reason === 'sign-out' || reason === 'session-revoked') {
        toast.add({
          type: 'success',
          title: reason === 'session-revoked' ? m.success_session_revoked() : m.success_signed_out(),
        })
      }
    } catch {
      // Storage can be disabled by the browser.
    }
  }, [])

  return null
}

export function useSignOut(options: { reason?: 'sign-out' | 'session-revoked' } = {}) {
  const isSessionRevocation = options.reason === 'session-revoked'
  const [isSigningOut, setIsSigningOut] = useState(false)
  const pendingRef = useRef(false)

  async function signOut() {
    if (pendingRef.current) return false

    pendingRef.current = true

    setIsSigningOut(true)

    let reloading = false

    try {
      const { error } = await authClient.signOut()

      if (error) {
        const message = error.message?.trim() ? error.message : m.error_sign_out_failed()

        toast.add({
          type: 'error',
          title: isSessionRevocation ? m.error_something_went_wrong() : message,
        })
        return false
      }

      try {
        sessionStorage.setItem(noticeKey, isSessionRevocation ? 'session-revoked' : 'sign-out')
      } catch {
        // Sign out even if the notification cannot survive the reload.
      }

      globalThis.location.reload()
      reloading = true
      return true
    } catch {
      toast.add({
        type: 'error',
        title: isSessionRevocation ? m.error_something_went_wrong() : m.error_sign_out_failed(),
      })
      return false
    } finally {
      if (!reloading) {
        pendingRef.current = false
        setIsSigningOut(false)
      }
    }
  }

  return { isSigningOut, signOut }
}
