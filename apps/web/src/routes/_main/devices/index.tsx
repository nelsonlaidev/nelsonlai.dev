import type { PanelSettings } from '@nelsonlaidev/devices/nl11'

import { initialPanel, panelSizes, panelVariants, useControlPanel } from '@nelsonlaidev/devices/nl11'
import { cn } from '@nelsonlaidev/ui/cn'
import { createFileRoute, useHydrated } from '@tanstack/react-router'
import * as z from 'zod'

import { deviceTitle, infoIntro, infoPage, infoSection } from '@/features/pages/info-layout'
import { useLocaleHandoff } from '@/hooks/use-locale-handoff'
import { createJsonLdWebPage } from '@/lib/json-ld'
import { createSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { DesignDevices } from './-devices'
import { DevicePanel } from './-panel'

export const Route = createFileRoute('/_main/devices/')({
  head: () => {
    const page = {
      title: m.design_devices(),
      description: m.design_intro(),
      pathname: '/devices',
      locale: getLocale(),
    } as const
    return createSeoHead({ ...page, jsonLd: createJsonLdWebPage })
  },
  component: DevicesPage,
})

const panelSettings = z.object({
  variant: z
    .int()
    .min(0)
    .lt(panelVariants.length)
    .refine((value): value is PanelSettings['variant'] => value in panelVariants),
  size: z
    .int()
    .min(0)
    .lt(panelSizes.length)
    .refine((value): value is PanelSettings['size'] => value in panelSizes),
  icon: z.boolean(),
})

function DevicesPage() {
  const hydrated = useHydrated()
  const initial: PanelSettings | null = useLocaleHandoff('nl.components.locale', panelSettings, (): PanelSettings => ({
    variant: panel.variant,
    size: panel.size,
    icon: panel.icon,
  }))
  const { state: panel, onChange, onTest } = useControlPanel(initial)

  const state = hydrated ? panel : initialPanel

  return (
    <div id='devices' className={cn(infoPage, 'pb-16')}>
      <h1 className={deviceTitle}>{m.design_devices()}</h1>
      <p className={cn(infoIntro, 'mb-10')}>{m.design_intro()}</p>
      <DesignDevices panel={state} />
      <section id='components' className={cn(infoSection, 'mt-12 scroll-mt-20 pt-10')}>
        <DevicePanel state={state} onChange={onChange} onTest={onTest} />
      </section>
    </div>
  )
}
