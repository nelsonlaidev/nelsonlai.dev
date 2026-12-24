import { Avatar, AvatarFallback } from '@detent/ui/components/avatar'
import { Badge } from '@detent/ui/components/badge'
import { Button } from '@detent/ui/components/button'
import { Card, CardContent, CardHeader, CardTitle } from '@detent/ui/components/card'
import { panelVariants } from '@detent/ui/components/control-panel'
import { Separator } from '@detent/ui/components/separator'
import { UITheme } from '@detent/ui/components/ui-provider'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'
import { ControlPanelDemo } from './control-panel'

const meta = preview.meta({ title: 'Detent/NL–11' })

function Examples(props: { theme: 'light' | 'dark' }) {
  return (
    <UITheme
      theme={props.theme}
      className={css({
        padding: '6',
        color: 'foreground',
        backgroundColor: 'background',
        '& > :where(:not(:last-child))': { marginBlockEnd: '8' },
      })}
    >
      <ControlPanelDemo />
      <div className={css({ display: 'flex', gap: '4', flexWrap: 'wrap' })}>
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
        <CardContent className={css({ display: 'flex', gap: '3', alignItems: 'center', flexWrap: 'wrap' })}>
          <Avatar>
            <AvatarFallback>NL</AvatarFallback>
          </Avatar>
          {(['neutral', 'info', 'success', 'warning', 'danger'] as const).map((variant) => (
            <Badge key={variant} variant={variant}>
              <span
                aria-hidden='true'
                className={css({ borderRadius: 'full', boxSize: '1.5', backgroundColor: 'currentColor' })}
              />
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
