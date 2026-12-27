// Generated from manifest.json by @nelsonlaidev/scripts devices:generate. Do not edit.
export const devices = {
  nl01: {
    code: 'NL–01',
    src: '/images/devices/nl01.webp',
    dark: '/images/devices/nl-night.webp',
    pressed: '/images/devices/nl-day-pressed.webp',
    darkPressed: '/images/devices/nl-night-pressed.webp',
    size: [1716, 1320],
  },
  nl02: {
    code: 'NL–02',
    src: '/images/devices/nl02.webp',
    switch: '/images/devices/nl02-switch.webp',
    size: [1456, 1060],
  },
  nl03: { code: 'NL–03', src: '/images/devices/nl03.webp', size: [1560, 936] },
  nl04: {
    code: 'NL–04',
    src: '/images/devices/nl04.webp',
    compact: '/images/devices/nl04-compact.webp',
    size: [2360, 918],
  },
  nl05: {
    code: 'NL–05',
    src: '/images/devices/nl05.webp',
    lever: '/images/devices/nl05-lever.webp',
    size: [1760, 1530],
  },
  nl06: {
    code: 'NL–06',
    src: '/images/devices/nl06-day.webp',
    dark: '/images/devices/nl06-night.webp',
    size: [1920, 1280],
  },
  nl07: { code: 'NL–07', src: '/mark.svg' },
  nl08: { code: 'NL–08', src: '/images/devices/nl08.webp', pressed: '/images/devices/nl08-pressed.webp' },
  nl09: { code: 'NL–09', src: '/images/devices/nl09.webp', compact: '/images/devices/nl09-compact.webp' },
  nl10: { code: 'NL–10', src: '/images/email/nl10-comment.png' },
  nl11: { code: 'NL–11' },
  nl12: { code: 'NL–12', src: '/images/navigation/thumb-nl12-compact.webp' },
} as const

export type DeviceId = keyof typeof devices
