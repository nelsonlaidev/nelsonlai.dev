import { checkAvatarRateLimit, getAvatarVersion } from '@nelsonlaidev/api/lib/avatar'
import { users } from '@nelsonlaidev/db/schema/auth'
import { createRange } from '@nelsonlaidev/utils'
import { createFileRoute } from '@tanstack/react-router'
import { eq } from 'drizzle-orm'
import { render } from 'takumi-js'

import { db } from '@/lib/db'
import {
  authorPath,
  authorViewBox,
  avatarColor,
  defaultAvatarSeed,
  visitorColors,
  visitorSprites,
} from '@/lib/pixel-avatar'

async function renderAvatar(seed: number, author: boolean, size: number) {
  const sprite = visitorSprites[seed % visitorSprites.length]

  // Round pixel boundaries rather than scaling a small, antialiased bitmap.
  const boundary = (coordinate: number) => Math.round(((coordinate + 3) * size) / 17)

  const avatar = (
    <div
      style={{
        display: 'flex',
        width: size,
        height: size,
        background: author ? '#ff7946' : visitorColors[avatarColor(seed)],
      }}
    >
      {author ? (
        <svg width={size} height={size} viewBox={authorViewBox}>
          <path fill='#271408' d={authorPath} />
        </svg>
      ) : (
        sprite?.map((bits, y) =>
          createRange(11).map((x) =>
            bits & (1024 >> x) ? (
              <div
                key={`${String(x)}-${String(y)}-${String(bits)}`}
                style={{
                  position: 'absolute',
                  left: boundary(x),
                  top: boundary(y),
                  width: boundary(x + 1) - boundary(x),
                  height: boundary(y + 1) - boundary(y),
                  background: '#162634',
                }}
              />
            ) : null,
          ),
        )
      )}
    </div>
  )

  return render(avatar, { width: size, height: size, format: 'webp' })
}

export const Route = createFileRoute('/api/avatar/{$id}.webp')({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const { id } = params
        const { searchParams } = new URL(request.url)
        const size = searchParams.get('size') ?? '120'

        if (!/^[\w-]{1,128}$/.test(id) || (size !== '84' && size !== '120')) {
          return new Response('Invalid avatar request', { status: 400 })
        }

        const limit = await checkAvatarRateLimit(request.headers)

        if (limit === 'limited') return new Response('Too many requests', { status: 429 })
        if (limit === 'unavailable') return new Response('Service unavailable', { status: 503 })

        try {
          const [user] = await db
            .select({ avatarSeed: users.avatarSeed, role: users.role })
            .from(users)
            .where(eq(users.id, id))

          if (!user) return new Response('Avatar not found', { status: 404 })

          const seed = user.avatarSeed ?? defaultAvatarSeed(id)
          const author = user.role === 'admin' && user.avatarSeed === null
          const image = await renderAvatar(seed, author, Number(size))
          const versioned = searchParams.get('v') === getAvatarVersion(user)

          return new Response(image, {
            headers: {
              'Content-Type': 'image/webp',
              'Cache-Control': versioned ? 'public, max-age=86400' : 'public, max-age=300',
            },
          })
        } catch (error) {
          console.error('Failed to render avatar', error)

          return new Response('Avatar unavailable', { status: 500, headers: { 'Cache-Control': 'no-store' } })
        }
      },
    },
  },
})
