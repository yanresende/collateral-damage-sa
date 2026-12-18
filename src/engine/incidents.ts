import type { ClaimCase, MapRecord } from '../types/game'

/** Everything on the day's incident map, oldest first. */
export function getIncidentLog(cases: ClaimCase[], extra: MapRecord[] = []): MapRecord[] {
  const timestamp = ({ incident }: MapRecord) => `${incident.date}T${incident.time}`
  return [...cases.flatMap(({ mapRecord }) => mapRecord ?? []), ...extra]
    .sort((a, b) => timestamp(a).localeCompare(timestamp(b)))
}
