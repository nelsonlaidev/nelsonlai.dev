import type { Snapshot } from './kuma.server'

import { ServiceState } from '@nelsonlaidev/devices/nl12/readings'

export type Service = Snapshot['groups'][number]['services'][number]

export const POLL_INTERVAL = 60_000
const MAX_READING_AGE = 5 * 60_000

export function freshSnapshot(snapshot: Snapshot | null, now: number) {
  return snapshot && now - snapshot.fetchedAt < MAX_READING_AGE ? snapshot : null
}

export function getServiceState(service: Service, now: number) {
  const last = service.checks.at(-1)

  return last && now - last.time < MAX_READING_AGE ? last.status : ServiceState.Unknown
}

export function overallStatus(snapshot: Snapshot | null, now: number, failed: boolean) {
  if (!snapshot) return { state: ServiceState.Unknown, code: 'unavailable', label: 'Status unavailable' }
  if (failed) return { state: ServiceState.Pending, code: 'interrupted', label: 'Updates interrupted' }

  const states = snapshot.groups.flatMap((group) => group.services.map((service) => getServiceState(service, now)))

  if (states.length === 0) {
    return { state: ServiceState.Unknown, code: 'unmonitored', label: 'No services monitored' }
  }

  if (states.includes(ServiceState.Down)) {
    return states.every((state) => state === ServiceState.Down)
      ? { state: ServiceState.Down, code: 'major_outage', label: 'All services down' }
      : { state: ServiceState.Down, code: 'partial_outage', label: 'Partial outage' }
  }

  if (snapshot.incidents.length > 0 || snapshot.history?.some((incident) => incident.active)) {
    return { state: ServiceState.Pending, code: 'incident', label: 'Active incident' }
  }

  if (states.includes(ServiceState.Unknown)) {
    return { state: ServiceState.Unknown, code: 'incomplete', label: 'Incomplete monitoring data' }
  }

  if (states.includes(ServiceState.Pending)) {
    return { state: ServiceState.Pending, code: 'pending', label: 'Checks pending' }
  }

  if (states.includes(ServiceState.Maintenance) || snapshot.maintenance.length > 0) {
    return { state: ServiceState.Maintenance, code: 'maintenance', label: 'Maintenance in progress' }
  }

  return { state: ServiceState.Operational, code: 'operational', label: 'All systems operational' }
}
