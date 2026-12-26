// Preloaded only by Playwright's preview server. The browser handles consent,
// while Better Auth exchanges the code and verifies the provider response here.
import { exportJWK, generateKeyPair, SignJWT } from 'jose'

const { publicKey, privateKey } = await generateKeyPair('RS256')
const key = { ...(await exportJWK(publicKey)), kid: 'playwright', alg: 'RS256', use: 'sig' }
const originalFetch = globalThis.fetch

globalThis.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input)

  if (url === 'https://www.googleapis.com/oauth2/v3/certs') {
    return Response.json({ keys: [key] })
  }

  if (url === 'https://github.com/login/oauth/access_token' || url === 'https://oauth2.googleapis.com/token') {
    const request = new Request(input, init)
    const body = new URLSearchParams(await request.text())
    const provider = url.startsWith('https://github.com/') ? 'github' : 'google'
    const code = body.get('code')
    if (
      request.method !== 'POST' ||
      body.get('client_id') !== `playwright-${provider}` ||
      body.get('client_secret') !== `test-${provider}-secret` ||
      !body.get('code_verifier') ||
      body.get('grant_type') !== 'authorization_code' ||
      !code?.startsWith('reader-')
    ) {
      return Response.json({ error: 'invalid_grant' }, { status: 400 })
    }

    const tokens = { access_token: code, token_type: 'Bearer', expires_in: 3600 }
    if (provider === 'github') return Response.json(tokens)

    const idToken = await new SignJWT({ name: 'Test Reader', email: `${code}@example.invalid`, email_verified: true })
      .setProtectedHeader({ alg: key.alg, kid: key.kid })
      .setIssuer('https://accounts.google.com')
      .setSubject(code)
      .setAudience('playwright-google')
      .setIssuedAt()
      .setExpirationTime('5m')
      .sign(privateKey)

    return Response.json({ ...tokens, id_token: idToken })
  }

  if (url === 'https://api.github.com/user' || url === 'https://api.github.com/user/emails') {
    const token = new Request(input, init).headers.get('authorization')?.split(' ')[1]
    if (!token?.startsWith('reader-')) return Response.json({}, { status: 401 })
    if (url.endsWith('/emails'))
      return Response.json([{ email: `${token}@example.invalid`, primary: true, verified: true }])

    return Response.json({ id: token, name: 'Test Reader', login: token })
  }

  return originalFetch(input, init)
}
