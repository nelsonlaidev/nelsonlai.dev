export function deviceImage(file: string, directory: 'devices' | 'navigation' | 'email' | 'nl11' | 'nl12' = 'devices') {
  if (!/^[a-z0-9-]+\.(?:webp|png)$/.test(file)) throw new Error(`Invalid device image: ${file}`)
  if (directory === 'nl11' || directory === 'nl12') return `/${directory}/${file}`
  return `/images/${directory}/${file}`
}
