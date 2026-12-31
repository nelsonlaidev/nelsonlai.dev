import { Tabs, TabsContent, TabsList, TabsTrigger } from '@nelsonlaidev/ui/components/tabs'

export default function TabsPreview() {
  return (
    <div className='grid min-w-0 gap-8'>
      {(['default', 'line'] as const).map((variant) => (
        <Tabs key={variant} defaultValue='drafts' className='gap-4'>
          <TabsList variant={variant} aria-label={`Posts (${variant})`}>
            <TabsTrigger value='drafts'>Drafts</TabsTrigger>
            <TabsTrigger value='live'>Live</TabsTrigger>
            <TabsTrigger value='trash' disabled>
              Trash
            </TabsTrigger>
          </TabsList>
          <TabsContent value='drafts'>Two drafts in progress</TabsContent>
          <TabsContent value='live'>Five published posts</TabsContent>
        </Tabs>
      ))}
    </div>
  )
}
