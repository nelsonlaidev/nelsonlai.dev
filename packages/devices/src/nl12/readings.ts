// Kuma supplies the first four states. Missing or stale readings are unknown.
export const ServiceState = {
  Down: 0,
  Operational: 1,
  Pending: 2,
  Maintenance: 3,
  Unknown: 4,
} as const

export const labels = {
  [ServiceState.Down]: 'Down',
  [ServiceState.Operational]: 'Operational',
  [ServiceState.Pending]: 'Pending',
  [ServiceState.Maintenance]: 'Maintenance',
  [ServiceState.Unknown]: 'Unknown',
} as const

export function utc(time: number) {
  return `${new Date(time).toISOString().slice(11, 19)} UTC`
}

export type Service = {
  id: number
  name: string
  checks: Array<{ time: number; ping: number | null; status: keyof typeof labels }>
}
