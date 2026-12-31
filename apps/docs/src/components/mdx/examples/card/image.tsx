import { Card, CardDescription, CardHeader, CardTitle } from '@nelsonlaidev/ui/components/card'

export default function ImageCard() {
  return (
    <Card size='sm' className='w-full max-w-72'>
      <img src='/dial.svg' width={640} height={400} alt='Black dial with a bright orange pointer' />
      <CardHeader>
        <CardTitle>Dial study</CardTitle>
        <CardDescription>Exploring how small marks indicate rotation.</CardDescription>
      </CardHeader>
    </Card>
  )
}
