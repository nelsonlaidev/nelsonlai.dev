import type { Snapshot } from './kuma.server'
import type { Service } from './status'

import { ServiceState } from '@nelsonlaidev/devices/nl12/readings'
import { expect, test } from 'vitest'

import { freshSnapshot, getServiceState, overallStatus } from './status'

const now = Date.UTC(2026, 0, 1)
const service: Service = {
  id: 1,
  name: 'Website',
  checks: [{ time: now, status: 1, ping: 42 }],
  uptime: 1,
}

const group = { id: 1, name: 'Websites', services: [service] }
const snapshot: Snapshot = {
  groups: [group],
  incidents: [],
  history: [],
  maintenance: [],
  fetchedAt: now,
}

test('snapshots and readings expire at exactly five minutes', () => {
  const expiresAt = now + 300_000

  expect(freshSnapshot(snapshot, expiresAt - 1)).toBe(snapshot)
  expect(freshSnapshot(snapshot, expiresAt)).toBeNull()
  expect(getServiceState(service, expiresAt - 1)).toBe(ServiceState.Operational)
  expect(getServiceState(service, expiresAt)).toBe(ServiceState.Unknown)
})

test('missing readings are unknown even when the snapshot is fresh', () => {
  const unchecked = { ...service, checks: [] }
  const data = { ...snapshot, groups: [{ ...group, services: [unchecked] }] }

  expect(getServiceState(unchecked, now)).toBe(ServiceState.Unknown)
  expect(overallStatus(data, now, false).code).toBe('incomplete')
})

test('failed updates distinguish cached readings from unavailable data', () => {
  expect(overallStatus(snapshot, now, false).code).toBe('operational')
  expect(overallStatus(snapshot, now, true).code).toBe('interrupted')
  expect(overallStatus(null, now, true).code).toBe('unavailable')
})

test('outages take priority over maintenance and distinguish partial from total downtime', () => {
  const down: Service = { id: 2, name: 'API', checks: [{ time: now, status: 0, ping: null }], uptime: 0 }
  const data = { ...snapshot, maintenance: [{ id: 1, title: 'Upgrade' }] }
  const partial = { ...data, groups: [{ ...group, services: [service, down] }] }
  const total = { ...data, groups: [{ ...group, services: [down] }] }

  expect(overallStatus(data, now, false).code).toBe('maintenance')
  expect(overallStatus(partial, now, false).code).toBe('partial_outage')
  expect(overallStatus(total, now, false).code).toBe('major_outage')
})
