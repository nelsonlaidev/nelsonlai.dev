import { randomBytes } from 'node:crypto'
import { open, readFile, rename, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { parseEnv } from 'node:util'

import { exchangeSpotifyToken, fetchSpotify, spotifyScopes } from '@nelsonlaidev/api/lib/spotify'

const redirect = new URL('http://127.0.0.1:3000')
const expiresAt = Date.now() + 15 * 60_000
const localFile = new URL('../../../apps/web/.env.local', import.meta.url)
const original = await readFile(localFile, 'utf-8')
const { SPOTIFY_CLIENT_ID: clientId, SPOTIFY_CLIENT_SECRET: clientSecret } = parseEnv(original)

if (!clientId || !clientSecret) {
  throw new Error('Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in apps/web/.env.local first.')
}

const state = randomBytes(32).toString('hex')
const authorization = new URL('https://accounts.spotify.com/authorize')
authorization.search = new URLSearchParams({
  client_id: clientId,
  redirect_uri: redirect.origin,
  response_type: 'code',
  scope: spotifyScopes.join(' '),
  show_dialog: 'true',
  state,
}).toString()

class SpotifySetupError extends Error {}

const saveSpotifyToken = async (code: string) => {
  const token = await exchangeSpotifyToken(clientId, clientSecret, {
    grant_type: 'authorization_code',
    redirect_uri: redirect.origin,
    code,
  })

  const granted = new Set(token?.scope?.split(' '))
  if (!token?.refresh_token || !spotifyScopes.every((scope) => granted.has(scope))) {
    throw new SpotifySetupError('Spotify did not grant both permissions.')
  }

  const endpoints = ['nowPlaying', 'topTracks', 'topArtists'] as const
  await Promise.all(
    endpoints.map(async (endpoint) => {
      const response = await fetchSpotify(endpoint, token.access_token)
      await response.body?.cancel()

      if (!response.ok) throw new SpotifySetupError(`Spotify ${endpoint} returned HTTP ${response.status}.`)
    }),
  )

  const setting = /^[ \t]*(?:export[ \t]+)?SPOTIFY_REFRESH_TOKEN[ \t]*=.*$/gm
  const entry = `SPOTIFY_REFRESH_TOKEN=${JSON.stringify(token.refresh_token)}`
  const matches = original.match(setting)
  const newline = original.includes('\r\n') ? '\r\n' : '\n'
  const next = matches ? original.replaceAll(setting, () => entry) : `${original.trimEnd()}${newline}${entry}${newline}`

  if ((matches?.length ?? 0) > 1 || parseEnv(next).SPOTIFY_REFRESH_TOKEN !== token.refresh_token) {
    throw new SpotifySetupError('Check the SPOTIFY_REFRESH_TOKEN entry in apps/web/.env.local.')
  }

  // Keep the old file intact if the exchange fails or the developer edits it during consent.
  const temporary = new URL(`.env.local.spotify-${process.pid}`, localFile)
  const handle = await open(temporary, 'wx', 0o600)

  try {
    try {
      await handle.writeFile(next)
    } finally {
      await handle.close()
    }

    if ((await readFile(localFile, 'utf-8')) !== original)
      throw new SpotifySetupError('The local environment file changed.')
    if (Date.now() >= expiresAt) throw new SpotifySetupError('Spotify authorization expired.')

    await rename(temporary, localFile)
  } finally {
    await rm(temporary, { force: true })
  }
}

let pending = false
let connected = false
const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store')
  response.setHeader('Content-Type', 'text/plain; charset=utf-8')
  response.setHeader('Referrer-Policy', 'no-referrer')
  response.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'")

  const url = URL.parse(request.url ?? '/', redirect)
  if (request.headers.host !== redirect.host || request.method !== 'GET' || url?.origin !== redirect.origin) {
    response.writeHead(404).end()
    return
  }

  const { pathname, searchParams } = url
  if (connected && pathname === '/connected') {
    response.once('finish', shutdown)
    response.end('Spotify connected. You can close this tab.')
    return
  }

  if (pending || connected) {
    response.writeHead(409).end()
    return
  }

  if (pathname === '/failed') {
    response
      .writeHead(400)
      .end('Spotify authorization did not complete. No settings changed. Open the local link to retry.')
    return
  }

  if (pathname === '/spotify') {
    response.setHeader('Set-Cookie', `spotify-state=${state}; HttpOnly; SameSite=Lax; Path=/; Max-Age=900`)
    response.writeHead(302, { Location: authorization.href }).end()
    return
  }

  const hasCookie = request.headers.cookie?.split(/;\s*/).includes(`spotify-state=${state}`)
  if (pathname !== '/' || searchParams.get('state') !== state || !hasCookie) {
    response.writeHead(400).end('Invalid request. Open the local authorization link again.')
    return
  }

  response.setHeader('Set-Cookie', 'spotify-state=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0')
  const code = searchParams.get('code')
  if (!code) {
    response.writeHead(303, { Location: '/failed' }).end()
    return
  }

  pending = true

  try {
    await saveSpotifyToken(code)
    connected = true
    console.info('Spotify verified. Updated SPOTIFY_REFRESH_TOKEN in apps/web/.env.local.')
    response.writeHead(303, { Location: '/connected' }).end()
    setTimeout(shutdown, 5000).unref()
  } catch (error) {
    pending = false
    console.error('Could not verify and save the Spotify grant.', diagnostic(error))
    response.writeHead(303, { Location: '/failed' }).end()
  }
})

function shutdown() {
  server.close()
  server.closeAllConnections()
}

// Provider and file errors can contain credentials. Only expose known messages and error codes.
function diagnostic(error: unknown) {
  if (!(error instanceof Error)) return 'Unexpected error'
  if ('code' in error && typeof error.code === 'string' && /^E[A-Z]+$/.test(error.code)) return error.code
  if (error instanceof SpotifySetupError) return error.message
  return error.name
}

server.on('error', (error) => {
  console.error(`Could not listen on ${redirect.host}. Free the port and try again.`, diagnostic(error))
  process.exitCode = 1
})

server.listen(Number(redirect.port), redirect.hostname, () => {
  console.info(`Open ${redirect.origin}/spotify in your browser to authorize Spotify. The link expires in 15 minutes.`)

  setTimeout(() => {
    if (connected) return

    console.error('Spotify authorization expired. Run pnpm --filter @nelsonlaidev/scripts spotify:auth again.')
    process.exitCode = 1
    shutdown()
  }, expiresAt - Date.now()).unref()
})
