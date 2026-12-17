import { type CSSProperties, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { css, cx } from 'styled-system/css'
import { addDays } from '../../lib/dates'
import type { Entry } from '../../lib/entries'
import { formatAmount, HABITS } from '../../lib/habits'
import { HABIT_HISTORY } from '../../lib/mockData'
import { AppIcon } from '../ui/AppIcon'
import { CheckIcon } from '../ui/icons'
import { StreakFlame } from '../ui/StreakFlame'
import { useLockScroll } from '../ui/useLockScroll'

const CONFETTI_COLORS = ['#8e6cef', '#f0663a', '#3d7bf0', '#e5484d', '#e9a23b', '#4fae5c', '#ffffff']

type Piece = { left: number; width: number; height: number; color: string; duration: number; delay: number; spin: number; drift: number }

function makeConfetti(): Piece[] {
  const random = (min: number, max: number) => min + Math.random() * (max - min)
  return Array.from({ length: 34 }, () => ({
    left: random(0, 97),
    width: Math.round(random(6, 8)),
    height: 10 + 2 * Math.floor(random(0, 3)),
    color: CONFETTI_COLORS[Math.floor(random(0, CONFETTI_COLORS.length))],
    duration: random(2.2, 3.6),
    delay: random(0, 0.9),
    spin: Math.round(random(-500, 500)),
    drift: Math.round(random(-60, 60)),
  }))
}

const screen = css({
  position: 'fixed',
  inset: 0,
  // Above the Log sheet, which slides away underneath it.
  zIndex: 25,
  background: 'base',
  animation: 'fadeIn .25s ease-out',
  transition: 'opacity .3s ease-in',
})
// Fades away when you tap Done or Log another, with everything sinking a little.
const screenLeaving = css({ opacity: 0 })
const columnLeaving = css({ transform: 'translateY(16px) scale(.98)' })

const LEAVE = 300 // milliseconds, the same as the transitions above

const column = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  maxWidth: '430px',
  marginInline: 'auto',
  overflow: 'hidden',
  transition: 'transform .3s ease-in',
})

const confetti = css({ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' })
const piece = css({
  position: 'absolute',
  top: '-20px',
  borderRadius: '2px',
  animation: 'fall var(--duration) var(--delay) cubic-bezier(.3, .6, .4, 1) both',
})

const main = css({
  position: 'relative',
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  paddingTop: 'calc(150px + env(safe-area-inset-top))',
  paddingInline: '28px',
  textAlign: 'center',
})

const iconBox = css({ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '120px', height: '120px' })
const ring = css({
  position: 'absolute',
  inset: 0,
  borderRadius: '36px',
  border: '2px solid',
  opacity: 0,
  animation: 'ring 1.4s .2s ease-out both',
})
const iconPop = css({ display: 'flex', animation: 'pop .55s cubic-bezier(.2, .8, .2, 1.3) both' })

const rise = css({ animation: 'rise .6s token(easings.smooth) both' })
const title = css({ marginTop: '30px', fontFamily: 'serif', fontSize: '38px', fontWeight: 500, lineHeight: 1.36, animationDelay: '.25s' })
const summary = css({ marginTop: '8px', color: 'soft', fontSize: '17px', lineHeight: 1.2, animationDelay: '.32s' })
const amount = css({ color: 'white', fontWeight: 700 })

const streakRow = css({ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '40px', animationDelay: '.5s' })
const counterWindow = css({ display: 'inline-block', height: '44px', overflow: 'hidden' })
const counterRoll = css({
  display: 'flex',
  flexDirection: 'column',
  transform: 'translateY(-50%)',
  animation: 'count 1.6s .6s token(easings.smooth) both',
})
const number = css({ height: '44px', fontFamily: 'serif', fontSize: '40px', fontWeight: 500, lineHeight: '44px' })
const newNumber = css({ color: 'notice' })
const streakLabel = css({ color: 'soft', fontSize: '17px', fontWeight: 600, lineHeight: 1.2, whiteSpace: 'nowrap' })

const week = css({ display: 'flex', gap: '12px', marginTop: '22px', animationDelay: '.7s' })
const dayCol = css({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' })
const dot = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '30px',
  height: '30px',
  borderRadius: '15px',
  background: 'rgb(255 255 255 / .07)',
  color: 'white',
})
const dotJustDone = css({ animation: 'pop .5s 1.1s cubic-bezier(.2, .8, .2, 1.4) both' })
const dayLetter = css({ color: 'muted', fontSize: '11px', fontWeight: 600, lineHeight: 1.2 })

const footer = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  paddingInline: '20px',
  paddingBottom: 'calc(40px + env(safe-area-inset-bottom))',
})

const button = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 600,
  lineHeight: 1.2,
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
  transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
  _active: { transform: 'scale(.95)' },
})
const doneButton = css({
  height: '56px',
  borderRadius: '28px',
  background: 'white',
  color: '#15161a',
  fontSize: '17px',
  boxShadow: '0 10px 28px rgb(0 0 0 / .45)',
  _hover: { filter: 'brightness(.92)' },
})
const againButton = css({
  height: '50px',
  borderRadius: '25px',
  color: 'text',
  fontSize: '16px',
  _hover: { background: 'rgb(255 255 255 / .06)' },
})

type LoggedScreenProps = {
  entry: Entry
  /** The habit's streak before and after this entry. */
  streakBefore: number
  streakAfter: number
  onDone: () => void
  onLogAnother: () => void
}

/** The celebration after logging: the habit, the amount, and the streak ticking up. */
export function LoggedScreen({ entry, streakBefore, streakAfter, onDone, onLogAnother }: LoggedScreenProps) {
  useLockScroll()
  const [pieces] = useState(makeConfetti)
  const [today] = useState(() => new Date())
  const habit = HABITS[entry.habit]
  const grew = streakAfter > streakBefore
  // Days in a row before today; today counts once something is logged today.
  const beforeToday = HABIT_HISTORY[entry.habit]?.streak ?? 0
  const doneToday = streakAfter > beforeToday
  const [leaving, setLeaving] = useState(false)
  const isLeaving = useRef(false)

  function leave(then: () => void) {
    if (isLeaving.current) return
    isLeaving.current = true
    setLeaving(true)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setTimeout(then, reduced ? 0 : LEAVE)
  }

  return createPortal(
    <div role="dialog" aria-modal aria-label="Logged" className={cx(screen, leaving && screenLeaving)}>
      <div className={cx(column, leaving && columnLeaving)}>
        <div className={confetti} aria-hidden>
          {pieces.map((p, i) => (
            <span
              key={i}
              className={piece}
              style={
                {
                  left: `${p.left}%`,
                  width: p.width,
                  height: p.height,
                  background: p.color,
                  '--duration': `${p.duration}s`,
                  '--delay': `${p.delay}s`,
                  '--r': `${p.spin}deg`,
                  '--x': `${p.drift}px`,
                } as CSSProperties
              }
            />
          ))}
        </div>

        <main className={main}>
          <div className={iconBox}>
            <span className={ring} style={{ borderColor: habit.color }} aria-hidden />
            <span className={iconPop}>
              <AppIcon habit={entry.habit} size={104} />
            </span>
          </div>
          <h1 className={`${rise} ${title}`}>Logged</h1>
          <p className={`${rise} ${summary}`}>
            <span className={amount}>+{formatAmount(habit, entry.amount)}</span> of {habit.name}
          </p>

          {streakAfter > 0 && (
            <>
              <div className={`${rise} ${streakRow}`}>
                <StreakFlame size={40} />
                <span className={counterWindow}>
                  {grew ? (
                    <span className={counterRoll}>
                      <span className={number}>{streakBefore}</span>
                      <span className={`${number} ${newNumber}`}>{streakAfter}</span>
                    </span>
                  ) : (
                    <span className={`${number} ${newNumber}`}>{streakAfter}</span>
                  )}
                </span>
                <span className={streakLabel}>day streak</span>
              </div>

              {/* The three days before today, today, and the three after. */}
              <div className={`${rise} ${week}`}>
                {[-3, -2, -1, 0, 1, 2, 3].map((offset) => {
                  const done = offset < 0 ? -offset <= beforeToday : offset === 0 && doneToday
                  const isNew = offset === 0 && grew
                  return (
                    <div key={offset} className={dayCol}>
                      <span
                        className={isNew ? `${dot} ${dotJustDone}` : dot}
                        style={
                          done
                            ? {
                                background: habit.color,
                                boxShadow: isNew ? `0 0 0 4px color-mix(in srgb, ${habit.color} 25%, transparent)` : undefined,
                              }
                            : undefined
                        }
                      >
                        {done && <CheckIcon />}
                      </span>
                      <span className={dayLetter} style={offset === 0 ? { color: 'white' } : undefined}>
                        {addDays(today, offset).toLocaleDateString('en-US', { weekday: 'narrow' })}
                      </span>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </main>

        <footer className={footer}>
          <button type="button" className={`${button} ${doneButton}`} onClick={() => leave(onDone)} autoFocus>
            Done
          </button>
          <button type="button" className={`${button} ${againButton}`} onClick={() => leave(onLogAnother)}>
            Log another
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  )
}
