import projection from '@nelsonlaidev/devices/projections/nl06.json'

// Stable fragments connect the projected desk, equipment inventory and command menu.
export const deskDevices = new Map<string, (typeof projection.devices)[keyof typeof projection.devices]>(
  Object.entries(projection.devices).map(([key, item]) => [`gear-${key}`, item] as const),
)

const [width = 1, height = 1] = projection.size

export function deskTargetsFor(items: Array<{ name: string; id: string }>) {
  // Keep hit areas below all pins, and the active label above both layers.
  return items.flatMap((item) => {
    const device = deskDevices.get(item.id)
    if (!device) return []

    const shape = device.shape.map(([x = 0, y = 0]) => `${(x * 100) / width}% ${(y * 100) / height}%`).join(',')
    const [x = 0, y = 0] = device.pin
    const left = (x * 100) / width
    const position = { left: `${left}%`, top: `${(y * 100) / height}%` }

    return [
      {
        item,
        clipPath: `polygon(${shape})`,
        position,
        labelTransform: `translateX(clamp(-${left}cqw,-50%,calc(${100 - left}cqw - 100%)))`,
      },
    ]
  })
}
