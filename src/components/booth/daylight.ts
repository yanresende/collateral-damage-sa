import { getMinutesAfterOpening } from '../../engine/shift'

type Rgb = [number, number, number]

/** What the daylight multiplies the street by, along the shift. */
const LIGHT: { at: string; rgb: Rgb }[] = [
  { at: '09:00', rgb: [255, 255, 255] },
  { at: '13:00', rgb: [255, 255, 255] },
  { at: '15:00', rgb: [255, 214, 158] },
  { at: '16:00', rgb: [222, 136, 98] },
  { at: '16:30', rgb: [132, 88, 126] },
  { at: '17:00', rgb: [52, 58, 104] },
]
const LIGHTS_ON = getMinutesAfterOpening('15:45')
const LIGHTS_FULL = getMinutesAfterOpening('16:40')

/** `clock` counts minutes after opening. */
export function getDaylight(clock: number): Rgb {
  const stops = LIGHT.map(({ at, rgb }) => ({ at: getMinutesAfterOpening(at), rgb }))
  const next = stops.findIndex(({ at }) => at > clock)
  if (next < 0) return stops[stops.length - 1].rgb
  const [from, to] = [stops[next - 1], stops[next]]
  const progress = (clock - from.at) / (to.at - from.at)
  return from.rgb.map((value, i) => Math.round(value + (to.rgb[i] - value) * progress)) as Rgb
}

/** Opacity of the lit windows, from 0 to 1. */
export const getWindowLights = (clock: number): number =>
  Math.min(1, Math.max(0, (clock - LIGHTS_ON) / (LIGHTS_FULL - LIGHTS_ON)))
