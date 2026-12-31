// Keep destructive development commands and browser fixtures on the same local targets.
export function validateLocalDatabaseUrl(url: string) {
  const target = new URL(url)
  const name = target.pathname.slice(1)
  const host = target.hostname
  if (
    !['postgres:', 'postgresql:'].includes(target.protocol) ||
    !['localhost', '127.0.0.1', '[::1]'].includes(host) ||
    !/^(?:nelsonlaidev|[\w-]+_(?:test|dev))$/.test(name) ||
    [...target.searchParams.keys()].some((key) => !['sslmode', 'application_name'].includes(key))
  ) {
    throw new Error('Use the local Compose database or a disposable local database ending in _test or _dev.')
  }
  return { name, label: `${host}:${target.port || '5432'}/${name}` }
}
