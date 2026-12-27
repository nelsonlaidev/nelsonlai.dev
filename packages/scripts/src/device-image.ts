export function deviceImage(file: string, directory: 'devices' | 'navigation' | 'email' | 'control-panel' = 'devices') {
  if (!/^[a-z0-9-]+\.(?:webp|png)$/.test(file)) throw new Error(`Invalid device image: ${file}`)
  if (directory === 'control-panel') return `/control-panel/${file}`
  return `/images/${directory}/${file}`
}
