import type { Context } from '@nelsonlaidev/api/context'

import { createHash, randomBytes } from 'node:crypto'

import { getCookie, setCookie } from '@tanstack/react-start/server'

import { ENV } from '@/env'
import { publishedPosts } from '@/features/posts/posts.server'

import { auth } from './auth'
import { db } from './db'
import { getLocalizedUrl } from './url'

const sessions = new WeakMap<Request, ReturnType<typeof readSession>>()

async function readSession(request: Request) {
  return auth.api.getSession({ headers: request.headers })
}

export async function getSession(request: Request) {
  const existing = sessions.get(request)
  if (existing) return existing

  const session = readSession(request)
  sessions.set(request, session)

  return session
}

export async function createORPCContext(request: Request, group?: string): Promise<Context> {
  // Local previews have no trusted edge. Never let a client-supplied identifier replace production IP quotas.
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(new URL(ENV.SITE_URL).hostname)
  let localClient = local ? getCookie('nl.local') : undefined
  if (local && !localClient && !request.headers.has('cf-connecting-ip') && request.method === 'POST') {
    localClient = randomBytes(24).toString('base64url')
    setCookie('nl.local', localClient, { httpOnly: true, sameSite: 'lax', path: '/' })
  }

  const anonymous = group && ['github', 'spotify', 'umami', 'wakatime', 'posts'].includes(group)
  const session = anonymous ? null : await getSession(request)

  // Only issue the anonymous credential on a write, never during SSR or prefetch.
  let token = session || anonymous ? undefined : getCookie('nl.guestbook')

  if (
    !session &&
    !token &&
    request.method === 'POST' &&
    new URL(request.url).pathname === '/api/rpc/guestbook/create'
  ) {
    token = randomBytes(32).toString('base64url')
    setCookie('nl.guestbook', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: new URL(ENV.SITE_URL).protocol === 'https:' || new URL(request.url).protocol === 'https:',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    })
  }

  const guestbookTokenHash = token ? createHash('sha256').update(token).digest('hex') : undefined

  return {
    auth,
    db,
    session,
    guestbookTokenHash,
    localClient,
    headers: request.headers,
    getPosts: publishedPosts,
    getLocalizedUrl,
  }
}
