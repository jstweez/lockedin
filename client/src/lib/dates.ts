/** Formats a date like "Saturday, Dec 12". */
export function formatDay(date: Date): string {
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' })
  const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return `${weekday}, ${day}`
}

/** Formats a time like "9:10 PM". */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

/** Formats minutes like "1h 05m", or "45m" under an hour. */
export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  if (hours === 0) return `${minutes}m`
  return `${hours}h ${String(minutes).padStart(2, '0')}m`
}
