import type { Outputs } from '@nelsonlaidev/api/routers'
import type { Page } from '@playwright/test'

import { COMMON_ERROR_STATUSES, ORPCError } from '@orpc/client'

// Encode the same JSON envelope as the site's RPC transport.
export async function fulfillRpc<Group extends keyof Outputs, Operation extends keyof Outputs[Group] & string>(
  page: Page,
  group: Group,
  operation: Operation,
  data: Outputs[Group][Operation],
) {
  await page.route(`**/api/rpc/${group}/${operation}`, async (route) => route.fulfill({ json: { json: data } }))
}

export async function rejectRpc(
  page: Page,
  procedure: string,
  code: 'INTERNAL_SERVER_ERROR' | 'TOO_MANY_REQUESTS' | 'BAD_REQUEST',
) {
  const error = new ORPCError(code)

  await page.route(`**/api/rpc/${procedure}`, async (route) =>
    route.fulfill({ status: COMMON_ERROR_STATUSES[code], json: { json: error.toJSON() } }),
  )
}
