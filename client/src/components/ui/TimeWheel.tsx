import { type KeyboardEvent, type MouseEvent, type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { css, cva } from 'styled-system/css'
import { playTick } from '../../lib/sounds'

const ROW = 36 // height of one row, in pixels

// Each look of column on the board: the time spent in the Log sheet, a clock in When.
const LOOKS = {
  duration: { width: 64, sizes: [28, 20], fades: [1, 0.42, 0.16], tilt: true },
  clock: { width: 70, sizes: [24, 19], fades: [1, 0.45, 0.2], tilt: false },
  ampm: { width: 60, sizes: [17, 15], fades: [1, 0.45, 0.45], tilt: false },
  // One digit after the decimal point, such as the 4 in 162.4 lb.
  digit: { width: 20, sizes: [28, 20], fades: [1, 0.42, 0.16], tilt: true },
}

/** Keeps a row number on the wheel: wraps round if it loops, otherwise stops at the ends. */
function settle(i: number, count: number, loop?: boolean): number {
  return loop ? ((i % count) + count) % count : Math.min(count - 1, Math.max(0, i))
}

const column = css({
  // Above the highlight band behind the picked row, and the frame the rows glide in.
  position: 'relative',
  height: `${ROW * 5}px`,
  overflow: 'hidden',
  // Dragging the column turns the wheel instead of scrolling the sheet.
  touchAction: 'none',
  userSelect: 'none',
  outline: 'none',
  borderRadius: '10px',
  _focusVisible: { boxShadow: '0 0 0 2px token(colors.accentLight)' },
})

const row = cva({
  base: {
    position: 'absolute',
    left: 0,
    right: 0,
    // The middle slot. Each row is moved up or down from here as the wheel turns.
    top: `${ROW * 2}px`,
    height: `${ROW}px`,
    color: 'white',
    fontWeight: 600,
    lineHeight: 1,
    fontVariantNumeric: 'tabular-nums',
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
    willChange: 'transform, opacity',
  },
  variants: {
    look: {
      duration: { textAlign: 'right' },
      clock: { textAlign: 'center' },
      ampm: { textAlign: 'center', fontWeight: 700 },
      digit: { textAlign: 'left' },
    },
  },
})

/** Goes from a to b as t goes from 0 to 1. */
function mix(a: number, b: number, t: number): number {
  return a + (b - a) * Math.min(1, Math.max(0, t))
}

type WheelColumnProps = {
  /** Read out by screen readers, such as "Hours". */
  label: string
  /** What each value looks like, in order. */
  options: string[]
  index: number
  onChange: (index: number) => void
  /** Goes round from the last value back to the first, like the minutes on a clock. */
  loop?: boolean
  look: keyof typeof LOOKS
}

/**
 * One spinning column: drag or flick it, scroll it, use the arrow keys or tap a value.
 * The rows glide between values and it ticks as each one passes the middle.
 */
function WheelColumn({ label, options, index, onChange, loop, look }: WheelColumnProps) {
  const count = options.length
  const { width, sizes, fades, tilt } = LOOKS[look]

  // Where the wheel is, in rows. It's between two whole numbers while it moves.
  // On a wheel that loops it keeps counting past the end, so it can spin round smoothly.
  const [position, setPosition] = useState(index)
  const positionRef = useRef(index)
  const reported = useRef(index) // the value the page last heard about
  const tickedAt = useRef(index) // the row that last clicked past the middle
  const frame = useRef(0)
  const dragged = useRef(false)
  const wheelTravel = useRef(0)
  const ref = useRef<HTMLDivElement>(null)
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  })

  /** Moves the wheel, ticks as rows pass the middle, and tells the page the new value if asked to. */
  const place = useCallback(
    (next: number, report: boolean) => {
      positionRef.current = next
      setPosition(next)
      const middle = Math.round(next)
      if (middle !== tickedAt.current) {
        tickedAt.current = middle
        playTick()
      }
      const value = settle(middle, count, loop)
      if (report && value !== reported.current) {
        reported.current = value
        onChangeRef.current(value)
      }
    },
    [count, loop],
  )

  /** Glides to a row, slowing down as it arrives. */
  const glideTo = useCallback(
    (target: number, report: boolean) => {
      cancelAnimationFrame(frame.current)
      const from = positionRef.current
      const distance = target - from
      if (Math.abs(distance) < 0.001 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        place(target, report)
        return
      }
      // Further spins take a little longer, but never drag on.
      const duration = Math.min(520, 220 + 60 * Math.abs(distance))
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        place(from + distance * (1 - (1 - t) ** 3), report)
        if (t < 1) frame.current = requestAnimationFrame(step)
      }
      frame.current = requestAnimationFrame(step)
    },
    [place],
  )

  /** The closest row to where the wheel is now that shows this value. */
  const nearestRow = useCallback(
    (value: number) => {
      if (!loop) return value
      const here = Math.round(positionRef.current)
      const ahead = (((value - settle(here, count, true)) % count) + count) % count
      return ahead > count / 2 ? here + ahead - count : here + ahead
    },
    [count, loop],
  )

  // The page changed the value, such as tapping the 1h chip: glide there.
  useEffect(() => {
    if (index === reported.current) return
    reported.current = index
    glideTo(nearestRow(index), false)
  }, [index, glideTo, nearestRow])

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  /** Keeps a wheel that doesn't loop between its ends; reaching past them only stretches a little. */
  function withinEnds(next: number): number {
    if (loop) return next
    if (next < 0) return next * 0.3
    if (next > count - 1) return count - 1 + (next - (count - 1)) * 0.3
    return next
  }

  function stepTo(row: number) {
    glideTo(loop ? row : Math.min(count - 1, Math.max(0, row)), true)
  }

  // The scroll wheel or trackpad. Added by hand so it can stop the sheet scrolling too.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    function onWheel(event: WheelEvent) {
      event.preventDefault()
      wheelTravel.current += event.deltaY
      const steps = Math.trunc(wheelTravel.current / ROW)
      if (steps === 0) return
      wheelTravel.current -= steps * ROW
      const next = Math.round(positionRef.current) + steps
      glideTo(loop ? next : Math.min(count - 1, Math.max(0, next)), true)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [count, loop, glideTo])

  // Follows the finger anywhere once it's down on the column, so it can't slip off mid-drag.
  // Letting go mid-flick keeps it spinning for a moment, then it settles on a value.
  function startDrag(event: PointerEvent) {
    cancelAnimationFrame(frame.current)
    const startY = event.clientY
    const startPosition = positionRef.current
    let lastY = startY
    let lastTime = event.timeStamp
    let speed = 0 // rows per millisecond
    dragged.current = false

    function move(moved: globalThis.PointerEvent) {
      const distance = startY - moved.clientY
      if (!dragged.current && Math.abs(distance) > 4) dragged.current = true
      if (!dragged.current) return
      const elapsed = Math.max(1, moved.timeStamp - lastTime)
      speed = 0.8 * ((lastY - moved.clientY) / ROW / elapsed) + 0.2 * speed
      lastY = moved.clientY
      lastTime = moved.timeStamp
      place(withinEnds(startPosition + distance / ROW), true)
    }

    function end(ended: globalThis.PointerEvent) {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      if (!dragged.current) return
      // A finger held still before letting go means no flick.
      if (ended.timeStamp - lastTime > 80) speed = 0
      stepTo(Math.round(positionRef.current + speed * 180))
    }

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
  }

  // After a drag, the pointer lifting off a value shouldn't also pick it.
  function swallowClickAfterDrag(event: MouseEvent) {
    if (!dragged.current) return
    event.preventDefault()
    event.stopPropagation()
    dragged.current = false
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowUp') stepTo(Math.round(positionRef.current) - 1)
    else if (event.key === 'ArrowDown') stepTo(Math.round(positionRef.current) + 1)
    else return
    event.preventDefault()
  }

  // Only the rows near the middle are drawn. Each keeps its key as it moves, so it glides.
  const rows: number[] = []
  for (let k = Math.floor(position) - 3; k <= Math.ceil(position) + 3; k++) {
    if (loop || (k >= 0 && k < count)) rows.push(k)
  }

  return (
    <div
      ref={ref}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuetext={options[index]}
      className={column}
      style={{ width }}
      onPointerDown={startDrag}
      onClickCapture={swallowClickAfterDrag}
      onKeyDown={onKeyDown}
    >
      {rows.map((k) => {
        const offset = k - position
        const distance = Math.abs(offset)
        const fade =
          distance <= 1
            ? mix(fades[0], fades[1], distance)
            : distance <= 2
              ? mix(fades[1], fades[2], distance - 1)
              : mix(fades[2], 0, (distance - 2) / 0.8)
        return (
          <button
            key={k}
            type="button"
            tabIndex={-1}
            aria-hidden
            className={row({ look })}
            style={{
              fontSize: mix(sizes[0], sizes[1], distance),
              opacity: fade,
              transform: `translateY(${offset * ROW}px)${tilt ? ` perspective(200px) rotateX(${offset * -18}deg)` : ''}`,
            }}
            onClick={() => stepTo(k)}
          >
            {options[settle(k, count, loop)]}
          </button>
        )
      })}
    </div>
  )
}

const wheel = css({ position: 'relative', display: 'flex', alignItems: 'center', height: '180px' })

// The band behind the picked row.
const band = css({
  position: 'absolute',
  left: 0,
  right: 0,
  top: `${ROW * 2}px`,
  height: `${ROW}px`,
  borderRadius: '10px',
  background: 'rgb(255 255 255 / .07)',
})

// Fades the far rows into the sheet, top and bottom.
// Fades the top and bottom rows out into whatever is behind the wheel, in any sheet.
const fadeEdges = css({
  maskImage: 'linear-gradient(transparent, black 60px, black calc(100% - 60px), transparent)',
})

const half = css({ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' })
const unit = css({ width: '30px', color: 'subtle', fontSize: '15px', fontWeight: 600, lineHeight: 1.2 })

const HOURS = Array.from({ length: 24 }, (_, i) => i) // 0 to 23 hours
const MINUTES = Array.from({ length: 60 }, (_, i) => i) // every minute, 0 to 59
const MINUTE_LABELS = MINUTES.map((m) => String(m).padStart(2, '0'))

type DurationWheelProps = {
  /** The total time, in minutes. */
  minutes: number
  onChange: (minutes: number) => void
  className?: string
}

/** Hours and minutes, for how long you spent on something. */
export function DurationWheel({ minutes, onChange, className }: DurationWheelProps) {
  const hours = Math.min(HOURS.length - 1, Math.floor(minutes / 60))
  const rest = minutes % 60

  return (
    <div className={`${wheel} ${fadeEdges} ${className ?? ''}`}>
      <span className={band} aria-hidden />
      <div className={half}>
        <WheelColumn
          label="Hours"
          look="duration"
          options={HOURS.map(String)}
          index={hours}
          onChange={(i) => onChange(HOURS[i] * 60 + rest)}
        />
        <span className={unit}>hr</span>
      </div>
      <div className={half}>
        <WheelColumn
          label="Minutes"
          look="duration"
          options={MINUTE_LABELS}
          index={rest}
          onChange={(i) => onChange(hours * 60 + MINUTES[i])}
        />
        <span className={unit}>min</span>
      </div>
    </div>
  )
}

const clock = css({ justifyContent: 'center', gap: '6px' })
const colon = css({ position: 'relative', fontSize: '24px', fontWeight: 600, lineHeight: 1.2 })
const spacer = css({ width: '18px' })

const CLOCK_HOURS = Array.from({ length: 12 }, (_, i) => i + 1) // 1 to 12

export type ClockTime = { hour: number; minute: number; pm: boolean }

type ClockWheelProps = {
  /** hour is 1 to 12, minute is 0 to 59. */
  time: ClockTime
  onChange: (time: ClockTime) => void
  className?: string
}

/** Hour, minute and AM or PM, for a time of day. */
export function ClockWheel({ time, onChange, className }: ClockWheelProps) {
  return (
    <div className={`${wheel} ${clock} ${className ?? ''}`}>
      <span className={band} aria-hidden />
      <WheelColumn
        label="Hour"
        look="clock"
        loop
        options={CLOCK_HOURS.map(String)}
        index={time.hour - 1}
        onChange={(i) => onChange({ ...time, hour: CLOCK_HOURS[i] })}
      />
      <span className={colon} aria-hidden>
        :
      </span>
      <WheelColumn
        label="Minute"
        look="clock"
        loop
        options={MINUTE_LABELS}
        index={time.minute}
        onChange={(i) => onChange({ ...time, minute: MINUTES[i] })}
      />
      <span className={spacer} />
      <WheelColumn
        label="AM or PM"
        look="ampm"
        options={['AM', 'PM']}
        index={time.pm ? 1 : 0}
        onChange={(i) => onChange({ ...time, pm: i === 1 })}
      />
    </div>
  )
}

const decimal = css({ justifyContent: 'center' })
const point = css({ position: 'relative', marginInline: '1px', fontSize: '28px', fontWeight: 600, lineHeight: 1.2 })
const decimalUnit = css({ marginLeft: '8px', color: 'subtle', fontSize: '15px', fontWeight: 600, lineHeight: 1.2 })

const TENTHS = Array.from({ length: 10 }, (_, i) => String(i))

type DecimalWheelProps = {
  /** A number with one decimal place, such as 162.4. */
  value: number
  onChange: (value: number) => void
  /** The lowest and highest whole numbers on the wheel. */
  min: number
  max: number
  /** After the number, such as "lb". */
  unit: string
  className?: string
}

/** A number like 162.4 on two wheels: the whole number, then the tenths. For body weight. */
export function DecimalWheel({ value, onChange, min, max, unit: unitText, className }: DecimalWheelProps) {
  const tenthsTotal = Math.round(Math.min(max + 0.9, Math.max(min, value)) * 10)
  const whole = Math.floor(tenthsTotal / 10)
  const tenth = tenthsTotal % 10
  const wholes = Array.from({ length: max - min + 1 }, (_, i) => String(min + i))

  return (
    <div className={`${wheel} ${fadeEdges} ${decimal} ${className ?? ''}`}>
      <span className={band} aria-hidden />
      <WheelColumn
        label={`Whole ${unitText}`}
        look="duration"
        options={wholes}
        index={whole - min}
        onChange={(i) => onChange((10 * (min + i) + tenth) / 10)}
      />
      <span className={point} aria-hidden>
        .
      </span>
      <WheelColumn
        label={`Tenths of ${unitText}`}
        look="digit"
        options={TENTHS}
        index={tenth}
        onChange={(i) => onChange((10 * whole + i) / 10)}
      />
      <span className={decimalUnit}>{unitText}</span>
    </div>
  )
}
