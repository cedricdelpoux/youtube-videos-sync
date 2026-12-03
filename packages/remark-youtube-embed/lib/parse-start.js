const CLOCK = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/

/**
 * Turns a start time (`90`, `90s`, `1m30s`, `1h2m3s`) into seconds.
 *
 * @param {string | null} value
 */
export const parseStart = (value) => {
  const match = value && value.match(CLOCK)

  if (!match) {
    return undefined
  }

  const [hours, minutes, seconds] = match.slice(1).map(Number)
  const start = (hours || 0) * 3600 + (minutes || 0) * 60 + (seconds || 0)

  return start > 0 ? start : undefined
}
