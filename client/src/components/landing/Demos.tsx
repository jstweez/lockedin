import { css } from 'styled-system/css'
import type { HabitId } from '../../lib/habits'
import { AppIcon } from '../ui/AppIcon'
import { LogoMark } from '../ui/Logo'

// Little animated pictures of each feature, for the landing page. Each one plays once its
// section scrolls into view: --reveal-delay is when that section starts appearing.

/** A delay that counts from when the picture itself appears in its section. */
function after(seconds: number): string {
  return `calc(var(--reveal-delay, 0s) + ${(DEMO_START + seconds).toFixed(2)}s)`
}
// The picture is the third thing in its section, after the label and the title.
const DEMO_START = 0.16

const flame = css({ display: 'flex', paddingBottom: '10px', transformOrigin: '50% 85%', animation: 'sway 1.4s ease-in-out infinite' })
const streakRow = css({ marginTop: '8px', display: 'flex', alignItems: 'flex-end', gap: '10px' })
const counter = css({
  display: 'block',
  height: '1em',
  overflow: 'hidden',
  fontFamily: 'serif',
  fontSize: '72px',
  fontWeight: 500,
  lineHeight: 1,
})
const counterRoll = css({ display: 'block', animation: 'roll 2.2s cubic-bezier(.3, .9, .3, 1) backwards' })
const counterNumber = css({ display: 'block', height: '1em' })
const streakLabel = css({ paddingBottom: '10px', color: 'subtle', fontSize: '15px', whiteSpace: 'nowrap' })
const week = css({ marginTop: '6px', display: 'flex', justifyContent: 'space-between' })
const weekDay = css({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' })
const weekSquare = css({
  width: '30px',
  height: '30px',
  borderRadius: '10px',
  animation: 'fillIn .35s cubic-bezier(.2, .8, .2, 1.3) both',
})
const weekLetter = css({ color: 'muted', fontSize: '11px' })

/** A 47 day gym streak counting up, and this week's squares filling in. */
export function StreakDemo() {
  return (
    <>
      <div className={streakRow}>
        <span className={flame} aria-hidden>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="#f0663a">
            <path d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-3 1.5-4.5 2.5-6 .3 2 1.2 3 2.5 3-1-3 0-6 0-8z" />
          </svg>
        </span>
        <span className={counter}>
          <span className={counterRoll} style={{ animationDelay: after(0.1) }}>
            {[47, 46, 45, 44, 43, 42, 41, 40].map((n) => (
              <span key={n} className={counterNumber}>
                {n}
              </span>
            ))}
          </span>
        </span>
        <span className={streakLabel}>day gym streak</span>
      </div>
      <div className={week} aria-hidden>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, i) => (
          <span key={i} className={weekDay}>
            <span
              className={weekSquare}
              style={{
                animationDelay: after(0.6 + i * 0.1),
                // Today, still to do.
                ...(i === 6 ? { boxShadow: 'inset 0 0 0 1.5px rgb(229 72 77 / .6)' } : { background: '#e5484d' }),
              }}
            />
            <span className={weekLetter}>{letter}</span>
          </span>
        ))}
      </div>
    </>
  )
}

const notification = css({
  marginTop: '8px',
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  paddingBlock: '12px',
  paddingInline: '14px',
  borderRadius: '22px',
  background: 'rgb(62 64 72 / .7)',
  backdropFilter: 'blur(20px)',
  boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .12), 0 20px 40px -16px rgb(0 0 0 / .7)',
  animation: 'dropIn 1.4s token(easings.smooth) both',
})
const notificationIcon = css({ display: 'flex', flexShrink: 0, borderRadius: '9px', overflow: 'hidden' })
const notificationText = css({ flex: 1, minWidth: 0 })
const notificationTop = css({ display: 'flex', justifyContent: 'space-between', gap: '8px' })
const notificationTitle = css({ fontSize: '14px', fontWeight: 600, whiteSpace: 'nowrap' })
const notificationTime = css({ color: 'subtle', fontSize: '12px' })
const notificationBody = css({ marginTop: '2px', color: 'soft', fontSize: '13px', whiteSpace: 'nowrap' })

/** A streak-at-risk notification sliding in. */
export function ReminderDemo() {
  return (
    // Wrapped, so the section's rise and the notification's own drop don't share one element.
    <div aria-hidden>
      <div className={notification} style={{ animationDelay: after(0) }}>
        <span className={notificationIcon}>
          <LogoMark size={38} />
        </span>
        <div className={notificationText}>
          <div className={notificationTop}>
            <span className={notificationTitle}>Reading: 0 pages today</span>
            <span className={notificationTime}>now</span>
          </div>
          <p className={notificationBody}>10 pages keeps your 6-day streak.</p>
        </div>
      </div>
    </div>
  )
}

const gauge = css({ position: 'relative', width: '240px', marginTop: '12px', marginInline: 'auto' })
const gaugeSvg = css({ display: 'block', overflow: 'visible' })
const sweep = css({ animation: 'sweep 1.8s token(easings.smooth) both' })
const knob = css({ transformBox: 'fill-box', transformOrigin: 'center', animation: 'fillIn .35s cubic-bezier(.2, .8, .2, 1.3) both' })
const score = css({ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' })
const scoreNumber = css({ fontFamily: 'serif', fontSize: '50px', fontWeight: 500, lineHeight: 1 })
const scoreLabel = css({ color: '#8bd45a', fontSize: '13px', fontWeight: 700 })

/** The lock-in score gauge drawing itself up to 742. */
export function ScoreDemo() {
  return (
    <div className={gauge}>
      <svg className={gaugeSvg} viewBox="0 0 240 130" width="240" aria-hidden>
        <defs>
          <linearGradient id="score-gauge" x1="0" x2="1">
            <stop offset="0" stopColor="#e5484d" />
            <stop offset=".3" stopColor="#f08c2e" />
            <stop offset=".5" stopColor="#f5d90a" />
            <stop offset=".72" stopColor="#8bd45a" />
            <stop offset="1" stopColor="#22c55e" />
          </linearGradient>
        </defs>
        <path d="M 20 112 A 100 100 0 0 1 220 112" fill="none" stroke="rgb(255 255 255 / .07)" strokeWidth="14" strokeLinecap="round" />
        <path
          className={sweep}
          d="M 20 112 A 100 100 0 0 1 220 112"
          fill="none"
          stroke="url(#score-gauge)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray="233.1 314.2"
          style={{ '--len': 233.1, animationDelay: after(0.1) } as React.CSSProperties}
        />
        <circle className={knob} style={{ animationDelay: after(1.7) }} cx="188.9" cy="39.5" r="9" fill="#ffffff" stroke="#1d1e21" strokeWidth="4" />
      </svg>
      <div className={score}>
        <span className={scoreNumber}>742</span>
        <span className={scoreLabel}>Locked in</span>
      </div>
    </div>
  )
}

const WIDGETS: HabitId[] = ['code', 'spanish', 'chess', 'reading', 'gym']

const widgetGrid = css({
  width: '100%',
  marginTop: '10px',
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 56px)',
  justifyContent: 'space-between',
  rowGap: '14px',
})
const bob = css({ display: 'flex', justifyContent: 'center', animation: 'bob 3.4s ease-in-out infinite' })
const widgetRise = css({ display: 'flex', animation: 'rise .6s token(easings.smooth) backwards' })

/** A row of habit icons floating up and down. */
export function WidgetsDemo() {
  return (
    <div className={widgetGrid} role="img" aria-label="Widget icons">
      {WIDGETS.map((habit, i) => (
        <span key={habit} className={bob} style={{ animationDelay: `${i * 0.27}s` }}>
          <span className={widgetRise} style={{ animationDelay: after(i * 0.07) }}>
            <AppIcon habit={habit} size={56} />
          </span>
        </span>
      ))}
    </div>
  )
}
