declare module 'virtual:og-fonts' {
  type Subset = { points: number[]; load: () => Promise<{ default: string }> }
  const subsets: Record<'tc' | 'sc' | 'jp', Subset[]>
  export default subsets
}
