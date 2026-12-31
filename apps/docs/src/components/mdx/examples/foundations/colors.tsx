const colorTokens = [
  'background',
  'panel',
  'surface',
  'backdrop',
  'copy',
  'signal',
  'signal-ink',
  'info',
  'positive',
  'warning',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'link',
  'skeleton',
  'accent',
  'accent-foreground',
  'destructive',
  'border',
  'input',
  'ring',
  'chart-1',
  'chart-2',
  'chart-3',
  'chart-4',
  'chart-5',
  'sidebar',
  'sidebar-foreground',
  'sidebar-primary',
  'sidebar-primary-foreground',
  'sidebar-accent',
  'sidebar-accent-foreground',
  'sidebar-border',
  'sidebar-ring',
  'sidebar-skeleton',
] as const

export default function Colors() {
  return (
    <div className='grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-3 wrap-anywhere'>
      {colorTokens.map((token) => (
        <div key={token} className='overflow-hidden rounded-lg border bg-panel'>
          <div className='h-12 border-b' style={{ backgroundColor: `var(--${token})` }} />
          <div className='p-2'>
            <code className='text-xs text-muted-foreground'>{`--${token}`}</code>
          </div>
        </div>
      ))}
    </div>
  )
}
