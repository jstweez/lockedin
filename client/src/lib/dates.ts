/** Formats a date like "Saturday, Dec 12". */
export function formatDay(date: Date): string {
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' })
  const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return `${weekday}, ${day}`
}
