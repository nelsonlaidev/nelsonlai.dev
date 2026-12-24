// cspell:language en-US,es,pt-br
import { Button } from '@detent/ui/components/button'
import { Spinner } from '@detent/ui/components/spinner'
import { UIProvider, useUITranslation } from '@detent/ui/components/ui-provider'
import { css } from '@detent/ui/css'
import { token } from '@detent/ui/tokens'

import preview from '../.storybook/preview'
import { translations } from './translations'
import { WorkbenchPanel } from './workbench'

const meta = preview.meta({
  title: 'Detent/Overview',
  parameters: {
    docs: {
      description: {
        component:
          'Detent is Nelson Lai’s design system. Try the live workbench, then inspect the tokens that drive it.',
      },
      story: { inline: false, height: '640px' },
    },
  },
})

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

function Colors() {
  return (
    <div
      className={css({
        display: 'grid',
        gap: '4',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 12rem), 1fr))',
        overflowWrap: 'anywhere',
      })}
    >
      {colorTokens.map((color) => (
        <div key={color} className={css({ borderRadius: 'lg', borderWidth: '1px', overflow: 'hidden' })}>
          <div
            className={css({ borderBottomWidth: '1px', height: '20' })}
            style={{ backgroundColor: token.var(`colors.${color}`) }}
          />
          <div className={css({ padding: '3', '& > :where(:not(:last-child))': { marginBlockEnd: '1' } })}>
            <p className={css({ fontSize: 'sm', fontWeight: 'medium', lineHeight: 'sm' })}>{color}</p>
            <code className={css({ color: 'muted-foreground', fontSize: 'xs', lineHeight: 'xs' })}>
              {token.var(`colors.${color}`)}
            </code>
          </div>
        </div>
      ))}
    </div>
  )
}

export const Workbench = meta.story({
  parameters: {
    layout: 'padded',
    controls: { disable: true },
    actions: { disable: true },
    interactions: { disable: true },
  },
  render: () => <WorkbenchPanel />,
})

export const Palette = meta.story({
  render: () => <Colors />,
})

export const Typography = meta.story({
  render: () => (
    <div className={css({ maxWidth: '2xl', '& > :where(:not(:last-child))': { marginBlockEnd: '6' } })}>
      <h1 className={css({ fontSize: '4xl', fontWeight: 'medium', letterSpacing: 'tight', lineHeight: '4xl' })}>
        Geist · Detent
      </h1>
      <h2 className={css({ fontSize: '2xl', fontWeight: 'medium', lineHeight: '2xl' })}>
        A clear hierarchy for shared components
      </h2>
      <p>Body text uses the actual font-sans token. Muted text remains legible against the selected surface.</p>
      <p className={css({ color: 'muted-foreground', fontSize: 'sm', lineHeight: 'sm' })}>
        Small labels and supporting descriptions.
      </p>
      <p className={css({ fontFamily: 'mono' })}>Geist Mono: const count = 123_456</p>
      <p lang='zh-TW'>繁體中文：清楚呈現元件、狀態與互動。</p>
      <p lang='zh-CN'>简体中文：查看组件、状态与交互。</p>
      <p lang='ja'>日本語：コンポーネントの表示と操作を確認します。</p>
      <p lang='pt-BR'>Português: uma descrição longa para verificar a quebra de linha.</p>
      <p lang='es'>Español: instrucciones claras para los componentes.</p>
    </div>
  ),
})

export const Geometry = meta.story({
  render: () => (
    <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '8' } })}>
      <p className={css({ maxWidth: 'xl', color: 'muted-foreground', fontSize: 'sm', lineHeight: 'sm' })}>
        Start at 9px for controls. Use a smaller radius for nested items and a larger one for floating surfaces.
      </p>
      <div className={css({ display: 'flex', gap: '5', flexWrap: 'wrap' })}>
        {(['sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'] as const).map((radius) => (
          <div
            key={radius}
            className={css({
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: '1px',
              boxSize: '24',
              fontSize: 'sm',
              lineHeight: 'sm',
              backgroundColor: 'card',
            })}
            style={{ borderRadius: token.var(`radii.${radius}`) }}
          >
            {radius}
          </div>
        ))}
      </div>
      <div
        className={css({
          display: 'grid',
          gap: '3',
          borderRadius: 'lg',
          borderWidth: '1px',
          padding: '6',
          sm: { gridTemplateColumns: '9rem 1fr' },
        })}
      >
        <span>Spacing</span>
        <span>4px scale through Panda spacing tokens</span>
      </div>
    </div>
  ),
})

function ProviderStatus() {
  const label = useUITranslation('loading')

  return (
    <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '3' } })}>
      <Spinner />
      <p>Loading translation: {label}</p>
    </div>
  )
}

export const ProviderAndLabels = meta.story({
  render: () => (
    <div
      className={css({
        display: 'grid',
        gap: '8',
        maxWidth: '3xl',
        sm: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
      })}
    >
      <div>
        <h2 className={css({ marginBottom: '4', fontWeight: 'medium' })}>Default preview provider</h2>
        <ProviderStatus />
      </div>
      <UIProvider translations={{ ...translations, loading: '正在載入，請稍候', close: '關閉' }}>
        <div>
          <h2 className={css({ marginBottom: '4', fontWeight: 'medium' })}>Nested translated provider</h2>
          <ProviderStatus />
          <Spinner aria-label='Explicit operation label' />
        </div>
      </UIProvider>
      <p
        className={css({
          color: 'muted-foreground',
          fontSize: 'sm',
          lineHeight: 'sm',
          sm: { gridColumn: 'span 2 / span 2' },
        })}
      >
        UIProvider supplies default accessibility labels. Explicit labels take precedence. Storybook is not a production
        CSP audit.
      </p>
    </div>
  ),
})

export const AccessibilityAndMotion = meta.story({
  render: () => (
    <div className={css({ maxWidth: 'xl', '& > :where(:not(:last-child))': { marginBlockEnd: '5' } })}>
      <h2 className={css({ fontSize: 'xl', fontWeight: 'medium', lineHeight: 'xl' })}>
        Verify with keyboard and touch
      </h2>
      <p>
        Tab to controls to inspect visible focus. Use arrows within tabs, menus, selects, segments, and trees. Open an
        overlay, close it with Escape, and confirm focus returns to its trigger.
      </p>
      <div className={css({ display: 'flex', gap: '4', alignItems: 'center', flexWrap: 'wrap' })}>
        <Button>Focus me</Button>
        <Button disabled>Disabled</Button>
        <Spinner aria-label='Animated example' />
      </div>
      <p>
        Use the viewport toolbar for narrow screens. The preview respects the system reduced-motion preference. Motion
        preferences come directly from the shared stylesheet.
      </p>
      <p>
        Only supported states are shown. A failed image remains the real failed-image presentation; a table or tree
        empty message is explicitly supplied by its caller.
      </p>
    </div>
  ),
})
