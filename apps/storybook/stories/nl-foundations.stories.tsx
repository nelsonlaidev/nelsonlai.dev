import { Avatar, AvatarFallback } from '@nelsonlaidev/ui/components/avatar'
import { Badge } from '@nelsonlaidev/ui/components/badge'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Card, CardContent, CardHeader, CardTitle } from '@nelsonlaidev/ui/components/card'
import { panelVariants } from '@nelsonlaidev/ui/components/control-panel'
import { Separator } from '@nelsonlaidev/ui/components/separator'
import { UITheme } from '@nelsonlaidev/ui/components/ui-provider'

import preview from '../.storybook/preview'
import { ControlPanelDemo } from './control-panel'

const meta = preview.meta({ title: 'Detent/NL–11' })

function Examples(props: { theme: 'light' | 'dark' }) {
  return (
    <UITheme theme={props.theme} className='space-y-8 bg-background p-6 text-foreground'>
      <ControlPanelDemo />
      <div className='flex flex-wrap gap-4'>
        {panelVariants.map((variant) => (
          <Button variant={variant} key={variant}>
            {variant}
          </Button>
        ))}
        <Button disabled>Disabled</Button>
      </div>
      <Separator />
      <Card>
        <CardHeader>
          <CardTitle>Nelson Lai</CardTitle>
        </CardHeader>
        <CardContent className='flex flex-wrap items-center gap-3'>
          <Avatar>
            <AvatarFallback>NL</AvatarFallback>
          </Avatar>
          {(['neutral', 'info', 'success', 'warning', 'danger'] as const).map((variant) => (
            <Badge key={variant} variant={variant}>
              <span aria-hidden='true' className='size-1.5 rounded-full bg-current' />
              {variant}
            </Badge>
          ))}
        </CardContent>
      </Card>
    </UITheme>
  )
}

export const Light = meta.story({ render: () => <Examples theme='light' /> })
export const Dark = meta.story({ render: () => <Examples theme='dark' /> })
