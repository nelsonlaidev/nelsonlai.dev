import { Tabs, TabsContent, TabsList, TabsTrigger } from '@nelsonlaidev/ui/components/tabs'

export default function VerticalTabs() {
  return (
    <Tabs orientation='vertical' defaultValue='font' className='w-full max-w-sm gap-5'>
      <TabsList aria-label='Type samples'>
        <TabsTrigger value='font'>Sans</TabsTrigger>
        <TabsTrigger value='code'>Monospace</TabsTrigger>
      </TabsList>
      <TabsContent value='font' className='py-2'>
        Geist Sans
      </TabsContent>
      <TabsContent value='code' className='py-2 font-mono'>
        Geist Mono
      </TabsContent>
    </Tabs>
  )
}
