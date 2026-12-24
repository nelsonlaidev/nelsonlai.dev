import type { Config } from '@pandacss/dev'

import { defineConfig } from '@pandacss/dev'
import basePreset from '@pandacss/preset-base'
import pandaPreset from '@pandacss/preset-panda'

import {
  badge,
  button,
  fieldLegend,
  inputGroup,
  inputGroupAddon,
  inputGroupButton,
  popup,
  textControl,
} from './src/theme/recipes'
import { colors as semanticColors } from './src/theme/semantic-tokens/colors'
import {
  avatar,
  card,
  chartTooltip,
  dialog,
  drawer,
  dropdownMenu,
  field,
  select,
  selectControl,
  sheet,
  sidebar,
  slider,
  table,
  tabs,
  treeView,
} from './src/theme/slot-recipes'
import { colors } from './src/theme/tokens/colors'

// Quarter steps for compact controls between Panda's half-step tokens.
const spacing = {
  px: { value: '1px' },
  0.75: { value: '0.1875rem' },
  1.25: { value: '0.3125rem' },
  1.75: { value: '0.4375rem' },
  2.25: { value: '0.5625rem' },
  2.75: { value: '0.6875rem' },
  3.25: { value: '0.8125rem' },
  3.75: { value: '0.9375rem' },
  4.25: { value: '1.0625rem' },
  4.75: { value: '1.1875rem' },
}

const config: Config = defineConfig({
  presets: [basePreset, pandaPreset],
  include: ['./src/**/*.{ts,tsx}'],
  jsxFramework: 'react',
  jsxStyleProps: 'none',
  strictTokens: true,
  strictPropertyValues: true,
  prefix: 'detent',
  hash: { className: true, cssVar: false },
  forceImportExtension: true,
  importMap: '@detent/ui',
  // :scope matches the document root and the root of each dark theme scope.
  cssVarRoot: ':where(:scope, :host, .dark, [data-theme])',
  conditions: {
    extend: {
      // Let a caller's utility override a local default regardless of source order.
      lowSpecificity: ':where(&)',
      // Stop dark styles at nested light previews, including portaled controls.
      dark: '@scope (.dark, [data-theme=dark]) to ([data-theme=light])',
      hover: { '@media (hover: hover)': { '&:hover': '@slot' } },
      groupHover: { '@media (hover: hover)': { ':where(.group):hover &': '@slot' } },
      active: '&:active',
      disabled: '&:disabled',
      open: '&:where([data-state=open], [data-open]:not([data-open=false]))',
      closed: '&:where([data-state=closed], [data-closed]:not([data-closed=false]))',
      dataActive: '&:where([data-state=active], [data-active]:not([data-active=false]))',
      dataChecked: '&:where([data-state=checked], [data-checked]:not([data-checked=false]))',
      dataUnchecked: '&:where([data-state=unchecked], [data-unchecked]:not([data-unchecked=false]))',
      dataDisabled: '&:where([data-disabled]:not([data-disabled=false]))',
      startingStyle: '&[data-starting-style]',
      endingStyle: '&[data-ending-style]',
      highlighted: '&[data-highlighted]',
      pressed: '&[aria-pressed=true]',
      ariaInvalid: '&[aria-invalid=true]',
      expanded: '&[aria-expanded=true]',
      horizontal: '&:where([data-orientation=horizontal])',
      vertical: '&:where([data-orientation=vertical])',
      compactTree: '@media (pointer: coarse), (width <= 700px)',
      shortPhone: '@media (width <= 540px) and (500px < height <= 720px)',
      shortScreen: '@media (height <= 500px)',
      phoneLandscape: { '@media (640px <= width <= 940px) and (height <= 500px)': { '&&': '@slot' } },
      mobile: '@media (width < 801px)',
      desktop: '@media (width >= 801px)',
      cjk: ':where(:lang(zh), :lang(ja)) &',
    },
  },
  theme: {
    recipes: { badge, button, fieldLegend, inputGroup, inputGroupAddon, inputGroupButton, popup, textControl },
    slotRecipes: {
      avatar,
      card,
      chartTooltip,
      dialog,
      drawer,
      dropdownMenu,
      field,
      select,
      selectControl,
      sheet,
      sidebar,
      slider,
      table,
      tabs,
      treeView,
    },
    tokens: { colors },
    extend: {
      tokens: {
        fonts: {
          sans: { value: 'var(--font-sans)' },
          print: { value: 'Arial, sans-serif' },
          heading: { value: 'var(--font-sans)' },
          mono: { value: 'var(--font-mono)' },
        },
        fontSizes: {
          caption: { value: '0.8125rem' },
          control: { value: '0.9375rem' },
          admin: {
            xs: { value: '12px' },
            sm: { value: '13px' },
            md: { value: '14px' },
            lg: { value: '15px' },
          },
        },
        fontWeights: {
          book: { value: 450 },
          emphasis: { value: 500 },
          heading: { value: 570 },
          strong: { value: 600 },
          medium: { value: 525 },
          semibold: { value: 585 },
        },
        letterSpacings: {
          control: { value: '-0.012em' },
          interface: { value: '-0.018em' },
          label: { value: '-0.02em' },
          subheading: { value: '-0.03em' },
          heading: { value: '-0.04em' },
          display: { value: '-0.052em' },
        },
        lineHeights: {
          display: { value: 1.04 },
          heading: { value: 1.22 },
          control: { value: 1.4 },
          compact: { value: 1.45 },
          copy: { value: 1.55 },
          reading: { value: 1.78 },
          normal: { value: 'normal' },
          body: { value: 1.5 },
          xs: { value: 'calc(1 / 0.75)' },
          sm: { value: 'calc(1.25 / 0.875)' },
          lg: { value: 'calc(1.75 / 1.125)' },
          xl: { value: 1.4 },
          '2xl': { value: 'calc(2 / 1.5)' },
          '4xl': { value: 'calc(2.5 / 2.25)' },
        },
        zIndex: {
          overlay: { value: 50 },
        },
        radii: {
          control: { value: 'var(--ui-radius, 9px)' },
          panel: { value: '14px' },
          dialog: { value: '20px' },
          full: { value: 'calc(infinity * 1px)' },
          none: { value: '0' },
          sm: { value: 'calc(var(--radius) * 0.6)' },
          md: { value: 'calc(var(--radius) * 0.8)' },
          lg: { value: 'var(--radius)' },
          xl: { value: 'calc(var(--radius) * 1.4)' },
          '2xl': { value: 'calc(var(--radius) * 1.8)' },
          '3xl': { value: 'calc(var(--radius) * 2.2)' },
          '4xl': { value: 'calc(var(--radius) * 2.6)' },
        },
        spacing,
        sizes: spacing,
        easings: { detent: { value: 'cubic-bezier(0.19, 0.78, 0.23, 1)' } },
        durations: {
          instant: { value: '0ms' },
          normal: { value: '150ms' },
          fast: { value: 'var(--fast)' },
          control: { value: 'var(--control)' },
          popup: { value: 'var(--popup)' },
          sheet: { value: 'var(--sheet)' },
        },
        animations: {
          spin: { value: 'spin 800ms linear infinite' },
          enter: { value: 'enter var(--control) {easings.detent}' },
          exit: { value: 'exit var(--control) {easings.detent}' },
          'menu-enter': { value: 'menu-enter 220ms cubic-bezier(0.19, 0.78, 0.23, 1) backwards' },
          'menu-exit': { value: 'menu-exit 180ms ease-in both' },
          'menu-shade': { value: 'menu-shade 220ms ease-out backwards' },
          'menu-dim': { value: 'menu-dim 180ms ease-in both' },
          'like-settle': { value: 'like-settle 0.6s ease-out both' },
          'like-ripple': { value: 'like-ripple 0.65s ease-out both' },
          'skeleton-breathe': { value: 'skeleton-breathe 1.8s ease-in-out infinite' },
          'tree-view-content-down': { value: 'tree-view-content-down var(--popup) {easings.detent}' },
          'tree-view-content-up': { value: 'tree-view-content-up var(--popup) {easings.detent}' },
        },
      },
      semanticTokens: {
        colors: semanticColors,
        shadows: {
          // A transparent outer layer keeps WebKit from darkening the edges of rounded switch thumbs.
          key: { value: '0 0 transparent, var(--key)' },
          invalid: { value: '0 0 0 2px color-mix(in oklab, {colors.destructive} 15%, transparent)' },
          popup: { value: '0 0 0 1px {colors.border}, var(--float)' },
          dialog: { value: '0 0 0 1px {colors.border}, var(--modal)' },
          selected: { value: 'inset 2px 0 {colors.signal}' },
          float: { value: 'var(--float)' },
          modal: { value: 'var(--modal)' },
        },
      },
    },
  },
  utilities: {
    extend: {
      detentControl: {
        values: { type: 'boolean' },
        transform: (enabled, { token }) =>
          enabled
            ? {
                transitionProperty: 'background-color, color, border-color, box-shadow, opacity, translate',
                transitionDuration: token('durations.control'),
                transitionTimingFunction: token('easings.detent'),
              }
            : {},
      },
      detentItem: {
        values: { type: 'boolean' },
        transform: (enabled) =>
          enabled
            ? {
                minHeight: '2.125rem',
                overflowWrap: 'anywhere',
                '@media (pointer: coarse)': { minHeight: '2.75rem' },
              }
            : {},
      },
    },
  },
})

export default config
