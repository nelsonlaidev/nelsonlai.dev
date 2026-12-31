import { ServiceState } from '@nelsonlaidev/devices/nl12/readings'
import * as z from 'zod'

import { ENV } from '@/env'
import { freshSnapshot, POLL_INTERVAL } from '@/lib/status'

const RETRY_INTERVAL = 15_000

const monitor = z.object({ id: z.number(), name: z.string() })

const timestamp = z
  .string()
  .transform((value) => Date.parse(value.replace(' ', 'T').replace(/Z?$/u, 'Z')))
  .pipe(z.number())

const incident = z.object({
  id: z.number(),
  title: z.string(),
  content: z.string().nullish(),
  active: z.boolean(),
  createdDate: timestamp,
})

const page = z.object({
  config: z.object({ published: z.boolean() }),
  publicGroupList: z.array(z.object({ id: z.number(), name: z.string(), monitorList: z.array(monitor) })),
  incidents: z.array(incident),
  maintenanceList: z.array(z.object({ id: z.number(), title: z.string(), description: z.string().nullish() })),
})

const history = z.object({ incidents: z.array(incident) })

const heartbeat = z.object({
  status: z.union([
    z.literal(ServiceState.Down),
    z.literal(ServiceState.Operational),
    z.literal(ServiceState.Pending),
    z.literal(ServiceState.Maintenance),
  ]),
  time: timestamp,
  ping: z.number().nonnegative().nullable().default(null),
})

const polling = z.object({
  heartbeatList: z.record(z.string(), z.array(heartbeat)),
  uptimeList: z.record(z.string(), z.number().min(0).max(1).nullable()),
})

const pageUrl = new URL(ENV.KUMA_URL)
const slug = /^\/status\/([^/]+)\/?$/u.exec(pageUrl.pathname)?.[1]

async function fetchKuma<T>(source: string, path: string, schema: z.ZodType<T>) {
  try {
    const response = await fetch(new URL(`/api/status-page/${path}`, pageUrl), {
      signal: AbortSignal.timeout(5000),
      redirect: 'error',
    })

    if (!response.ok) {
      console.warn(`Kuma ${source} returned HTTP ${response.status}.`)

      return { data: null, transient: ![401, 403, 404, 410].includes(response.status) }
    }

    return { data: schema.parse(await response.json()), transient: false }
  } catch (error) {
    // Do not log upstream payloads or the private Kuma URL.
    if (error instanceof z.ZodError) {
      const issue = error.issues[0]

      console.warn(`Invalid Kuma ${source} response at ${issue?.path.join('.')} (${issue?.code}).`)

      return { data: null, transient: false }
    }

    console.warn(`Kuma ${source} request failed.`, error instanceof Error ? error.name : 'Unknown error')

    return { data: null, transient: true }
  }
}

function buildSnapshot(
  metadata: z.infer<typeof page>,
  beats: z.infer<typeof polling>,
  recent: z.infer<typeof history> | null,
) {
  // Only monitors listed on the published page may reach the browser.
  const groups = metadata.publicGroupList.map(({ id, name, monitorList }) => ({
    id,
    name,
    services: monitorList.map((service) => ({
      ...service,
      checks: beats.heartbeatList[service.id] ?? [],
      uptime: beats.uptimeList[`${service.id}_24`] ?? null,
    })),
  }))

  const currentIncidentIds = new Set(metadata.incidents.map(({ id }) => id))
  const pastIncidents = recent?.incidents.filter(({ id }) => !currentIncidentIds.has(id)) ?? null

  return {
    groups,
    incidents: metadata.incidents,
    maintenance: metadata.maintenanceList,
    history: pastIncidents,
    fetchedAt: Date.now(),
  }
}

export type Snapshot = ReturnType<typeof buildSnapshot>

let snapshot: Snapshot | null = null
let pending: Promise<void> | undefined
let retryAt = 0
let failed = false

async function refreshSnapshot() {
  const startedAt = Date.now()

  if (!slug) {
    console.warn('KUMA_URL must include /status/<slug>')

    failed = true
    retryAt = startedAt + POLL_INTERVAL

    return
  }

  const [metadata, beats, recent] = await Promise.all([
    fetchKuma('page', slug, page),
    fetchKuma('heartbeat', `heartbeat/${slug}`, polling),
    fetchKuma('incident history', `${slug}/incident-history`, history),
  ])

  failed = !metadata.data?.config.published || !beats.data

  // Only a temporary page fetch failure may bypass the publication check.
  if (!metadata.transient && !metadata.data?.config.published) {
    snapshot = null
  } else if (metadata.data && beats.data) {
    snapshot = buildSnapshot(metadata.data, beats.data, recent.data)
  }

  // Count upstream latency within the polling interval.
  retryAt = startedAt + (failed ? RETRY_INTERVAL : POLL_INTERVAL)
}

export async function getStatus() {
  if (Date.now() >= retryAt) {
    pending ??= refreshSnapshot()

    try {
      await pending
    } finally {
      pending = undefined
    }
  }

  const now = Date.now()

  snapshot = freshSnapshot(snapshot, now)

  return { snapshot, failed, now }
}
