import { createHmac } from 'node:crypto'
import { isIP } from 'node:net'

import { ENV } from '../env'

export function getAnonymousKey(headers: Headers, localClient?: string) {
  const forwardedIp = headers.get('cf-connecting-ip')?.trim() ?? ''
  const fallback = localClient ? `local:${localClient}` : '0.0.0.0'
  const ip = isIP(forwardedIp) ? forwardedIp : fallback

  return createHmac('sha256', ENV.IP_ADDRESS_SALT).update(ip).digest().subarray(0, 16).toString('base64url')
}
