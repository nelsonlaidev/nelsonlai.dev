import type { ChartTooltipVariant } from '@detent/ui/recipes'
import type { TooltipValueType } from 'recharts'

import { css, cx } from '@detent/ui/css'
import { chartTooltip } from '@detent/ui/recipes'
import { createContext, use, useId, useMemo } from 'react'
import * as RechartsPrimitive from 'recharts'

const INITIAL_DIMENSION = { width: 320, height: 200 } as const

type TooltipNameType = number | string

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode
    icon?: React.ComponentType
    color?: string
  }
>

type ChartContextProps = {
  config: ChartConfig
}

const ChartContext = createContext<ChartContextProps | null>(null)
ChartContext.displayName = 'ChartContext'

function useChart() {
  const context = use(ChartContext)

  if (!context) {
    throw new Error('useChart must be used within a <ChartContainer />')
  }

  return context
}

type ChartContainerProps = {
  config: ChartConfig
  children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>['children']
  initialDimension?: {
    width: number
    height: number
  }
} & React.ComponentProps<'div'>

export function ChartContainer(props: ChartContainerProps) {
  const { id, className, children, config, initialDimension = INITIAL_DIMENSION, ...rest } = props

  const uniqueId = useId()
  const chartId = `chart-${id ?? uniqueId.replaceAll(':', '')}`

  const contextValue = useMemo(() => ({ config }), [config])

  return (
    <ChartContext value={contextValue}>
      <div
        data-slot='chart'
        data-chart={chartId}
        className={cx(
          css({
            _lowSpecificity: {
              display: 'flex',
              justifyContent: 'center',
              aspectRatio: 'video',
              fontSize: 'xs',
              lineHeight: 'xs',
            },
            '& .recharts-cartesian-axis-tick text': { fill: 'muted-foreground' },
            "& .recharts-cartesian-grid line[stroke='#ccc']": { stroke: 'border' },
            '& .recharts-curve.recharts-tooltip-cursor': { stroke: 'border' },
            "& .recharts-dot[stroke='#fff']": { stroke: 'transparent' },
            "& .recharts-polar-grid [stroke='#ccc']": { stroke: 'border' },
            '& .recharts-radial-bar-background-sector': { fill: 'muted' },
            '& .recharts-rectangle.recharts-tooltip-cursor': { fill: 'muted' },
            "& .recharts-reference-line [stroke='#ccc']": { stroke: 'border' },
            "& .recharts-sector[stroke='#fff']": { stroke: 'transparent' },
            '& .recharts-surface:focus-visible': { outlineOffset: '[-2px]' },
          }),
          className,
        )}
        {...rest}
      >
        <ChartStyle id={chartId} config={config} />
        <RechartsPrimitive.ResponsiveContainer initialDimension={initialDimension}>
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext>
  )
}

type ChartStyleProps = {
  id: string
  config: ChartConfig
}

export function ChartStyle(props: ChartStyleProps) {
  const { id, config } = props
  const selectorId = id
    .replaceAll('\\', '\\\\')
    .replaceAll('<', '\\3c ')
    .replaceAll('"', '\\"')
    .replaceAll('\n', '\\a ')
    .replaceAll('\r', '\\d ')
    .replaceAll('\f', '\\c ')
  const colorConfig = Object.entries(config).filter(([key, item]) => {
    if (!item.color || !/^[\w-]+$/.test(key)) return false

    // Only interpolate color literals and local design tokens in the generated stylesheet.
    return (
      /^(?:#[\da-f]{3,8}|[a-z]+|var\(--[\w-]+\))$/i.test(item.color) ||
      /^(?:rgba?|hsla?|oklch)\([\d.% ,/+-]+\)$/i.test(item.color)
    )
  })

  if (colorConfig.length === 0) {
    return null
  }

  return (
    <style>
      {`
[data-chart="${selectorId}"] {
${colorConfig.map(([key, itemConfig]) => `  --color-${key}: ${itemConfig.color};`).join('\n')}
}
`}
    </style>
  )
}

type ChartTooltipProps = RechartsPrimitive.TooltipProps

export function ChartTooltip(props: ChartTooltipProps) {
  const { isAnimationActive = false, ...rest } = props

  return <RechartsPrimitive.Tooltip isAnimationActive={isAnimationActive} {...rest} />
}

type ChartTooltipContentProps = {
  className?: string
  color?: string
  hideLabel?: boolean
  hideIndicator?: boolean
  indicator?: ChartTooltipVariant['indicator']
  nameKey?: string
  labelKey?: string
} & Pick<
  React.ComponentProps<typeof RechartsPrimitive.Tooltip> &
    RechartsPrimitive.DefaultTooltipContentProps<TooltipValueType, TooltipNameType>,
  'active' | 'payload' | 'label' | 'labelFormatter' | 'labelClassName' | 'formatter'
>

export function ChartTooltipContent(props: ChartTooltipContentProps) {
  const {
    active,
    payload,
    className,
    indicator = 'dot',
    hideLabel = false,
    hideIndicator = false,
    label,
    labelFormatter,
    labelClassName,
    formatter,
    color,
    nameKey,
    labelKey,
  } = props

  const { config } = useChart()

  const nestLabel = payload?.length === 1 && indicator !== 'dot'
  const styles = chartTooltip({ indicator, nestLabel })

  const tooltipLabel = useMemo(() => {
    if (hideLabel || !payload?.length) {
      return null
    }

    const [item] = payload
    const key = String(labelKey ?? item?.dataKey ?? item?.name ?? 'value')
    const itemConfig = getPayloadConfigFromPayload(config, item, key)
    const value = !labelKey && typeof label === 'string' ? (config[label]?.label ?? label) : itemConfig?.label

    if (labelFormatter) {
      return <div className={cx(styles.label, labelClassName)}>{labelFormatter(value, payload)}</div>
    }

    if (!value) {
      return null
    }

    return <div className={cx(styles.label, labelClassName)}>{value}</div>
  }, [label, labelFormatter, payload, hideLabel, labelClassName, config, labelKey, styles.label])

  if (!active || !payload?.length) {
    return null
  }

  return (
    <div className={cx(styles.root, className)}>
      {nestLabel ? null : tooltipLabel}
      <div className={styles.list}>
        {payload
          .filter((item) => item.type !== 'none')
          .map((item, index) => {
            const key = String(nameKey ?? item.name ?? item.dataKey ?? 'value')
            const itemConfig = getPayloadConfigFromPayload(config, item, key)
            const entryPayload: unknown = item.payload
            const fill =
              typeof entryPayload === 'object' &&
              entryPayload !== null &&
              'fill' in entryPayload &&
              typeof entryPayload.fill === 'string'
                ? entryPayload.fill
                : undefined
            const indicatorColor = color ?? fill ?? item.color

            return (
              <div
                // Recharts may repeat series names and supplies stable tooltip positions.
                // oxlint-disable-next-line @eslint-react/no-array-index-key
                key={index}
                className={styles.item}
              >
                {formatter && item.value !== undefined && item.name ? (
                  // Preserve the reference formatter payload from Recharts.
                  // oxlint-disable-next-line typescript/no-unsafe-argument
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {itemConfig?.icon ? (
                      <itemConfig.icon />
                    ) : (
                      !hideIndicator && (
                        <div className={styles.indicator} style={{ '--indicator-color': indicatorColor }} />
                      )
                    )}
                    <div className={styles.details}>
                      <div className={styles.list}>
                        {nestLabel ? tooltipLabel : null}
                        <span className={styles.name}>{itemConfig?.label ?? item.name}</span>
                      </div>
                      {
                        // Preserve the null guard for runtime payloads from external chart data.
                        // oxlint-disable-next-line typescript/no-unnecessary-condition
                        item.value !== null && item.value !== undefined && (
                          <span className={styles.value}>
                            {typeof item.value === 'number' ? item.value.toLocaleString() : String(item.value)}
                          </span>
                        )
                      }
                    </div>
                  </>
                )}
              </div>
            )
          })}
      </div>
    </div>
  )
}

export const ChartLegend = RechartsPrimitive.Legend

type ChartLegendContentProps = {
  className?: string
  hideIcon?: boolean
  nameKey?: string
} & Pick<RechartsPrimitive.DefaultLegendContentProps, 'payload'> &
  Pick<RechartsPrimitive.LegendProps, 'position'>

export function ChartLegendContent(props: ChartLegendContentProps) {
  const { className, hideIcon = false, payload, position = 'bottom', nameKey } = props

  const { config } = useChart()

  if (!payload?.length) {
    return null
  }

  return (
    <div
      className={cx(
        css({ _lowSpecificity: { display: 'flex', gap: '4', alignItems: 'center', justifyContent: 'center' } }),
        position === 'top' ? css({ paddingBottom: '3' }) : css({ paddingTop: '3' }),
        className,
      )}
    >
      {payload
        .filter((item) => item.type !== 'none')
        .map((item, index) => {
          const key = String(nameKey ?? item.dataKey ?? 'value')
          const itemConfig = getPayloadConfigFromPayload(config, item, key)

          return (
            <div
              // Recharts may repeat series names and supplies stable legend positions.
              // oxlint-disable-next-line @eslint-react/no-array-index-key
              key={index}
              className={css({
                display: 'flex',
                gap: '1.5',
                alignItems: 'center',
                '& > svg': { boxSize: '3', color: 'muted-foreground' },
              })}
            >
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <div
                  className={css({ flexShrink: '0', borderRadius: 'xs', boxSize: '2' })}
                  style={{
                    backgroundColor: item.color,
                  }}
                />
              )}
              {itemConfig?.label}
            </div>
          )
        })}
    </div>
  )
}

function getPayloadConfigFromPayload(config: ChartConfig, payload: unknown, key: string) {
  if (typeof payload !== 'object' || payload === null) {
    return
  }

  const payloadPayload =
    'payload' in payload && typeof payload.payload === 'object' && payload.payload !== null
      ? payload.payload
      : undefined

  let configLabelKey: string = key

  if (key in payload && typeof payload[key as keyof typeof payload] === 'string') {
    configLabelKey = payload[key as keyof typeof payload]
  } else if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key as keyof typeof payloadPayload] === 'string'
  ) {
    configLabelKey = payloadPayload[key as keyof typeof payloadPayload]
  }

  return configLabelKey in config ? config[configLabelKey] : config[key]
}
