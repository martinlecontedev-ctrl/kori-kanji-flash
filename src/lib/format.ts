const WEEKDAYS_JP = ['日', '月', '火', '水', '木', '金', '土']

export function formatTodayJp(d: Date = new Date()): string {
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 · ${WEEKDAYS_JP[d.getDay()]}曜日`
}

/** Relative duration for SRS intervals — e.g. "10 min", "3 h", "5 d". */
export function formatInterval(ms: number): string {
  if (ms < 60_000) return '<1 min'
  if (ms < 3_600_000) return `${Math.round(ms / 60_000)} min`
  if (ms < 86_400_000) return `${Math.round(ms / 3_600_000)} h`
  return `${Math.round(ms / 86_400_000)} d`
}

/** Returns "now" if past-due, otherwise a short relative string. */
export function formatDueIn(ms: number): string {
  if (ms <= 0) return 'now'
  return formatInterval(ms)
}

export function formatSinceDate(d?: Date): string {
  if (!d) return 'Start today'
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `Since ${y}.${m}.${day}`
}

export function formatNextWave(hours: number | null): string {
  if (hours === null) return 'No upcoming reviews'
  if (hours === 0) return 'Next wave: ready now'
  if (hours < 24) return `Next wave: in ${hours} h`
  return `Next wave: in ${Math.round(hours / 24)} d`
}
