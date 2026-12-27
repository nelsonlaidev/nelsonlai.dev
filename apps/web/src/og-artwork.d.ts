declare module 'virtual:og-artwork' {
  const artwork: Record<string, () => Promise<string>>
  export default artwork
}
