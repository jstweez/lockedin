import { css } from 'styled-system/css'
import type { HabitId } from '../../lib/habits'
import { HABITS } from '../../lib/habits'
import { AppIcon } from '../ui/AppIcon'
import { PlusIcon } from '../ui/icons'
import { SectionHeader } from '../ui/SectionHeader'

// Where each habit icon sits around the circle, in degrees, starting at the top.
const RING_ANGLES = [-90, -18, 54, 126, 198]
const RING_RADIUS = 88

// 22px, not the board's 24px, because StatRow already has 2px of padding at its bottom.
const ring = css({ position: 'relative', marginTop: '22px', height: '230px' })

const centered = css({ position: 'absolute', left: '50%', top: '50%' })

const dashed = css({
  // 176px inside the line, as on the board.
  boxSizing: 'content-box',
  width: '176px',
  height: '176px',
  // Centered with margins, not transform, so the entry animation can scale it.
  marginLeft: '-89px',
  marginTop: '-89px',
  borderRadius: '50%',
  border: '1.5px dashed rgb(255 255 255 / .14)',
  // The circle grows in first, then the icons pop in around it.
  animation: 'pop .6s token(easings.smooth) .05s backwards',
})

const ringIcon = css({ display: 'flex', opacity: 0.9 })
const pop = css({ display: 'flex', animation: 'pop .5s cubic-bezier(.2, .8, .2, 1.3) both' })

const logButton = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '64px',
  height: '64px',
  // Centered with margins, not transform, so the entry animation can scale it.
  marginLeft: '-32px',
  marginTop: '-32px',
  borderRadius: '32px',
  background: 'white',
  color: '#15161a',
  boxShadow: '0 10px 30px rgb(0 0 0 / .5)',
  cursor: 'pointer',
  transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
  _hover: { filter: 'brightness(.92)' },
  // Pops in with the same bounce as the icons. "backwards" lets go of it once done, so the tap scale still works.
  animation: 'pop .5s cubic-bezier(.2, .8, .2, 1.3) .1s backwards',
  _active: { transform: 'scale(.95)' },
})

const rise = css({ animation: 'rise .6s token(easings.smooth) both' })

const message = css({ paddingInline: '32px', textAlign: 'center', animationDelay: '.2s' })
const title = css({ fontFamily: 'serif', fontSize: '26px', fontWeight: 500, lineHeight: 1.36 })
const subtitle = css({ marginTop: '6px', color: 'subtle', fontSize: '15px', lineHeight: 1.5 })

const quickStart = css({ marginTop: '24px', marginInline: '24px' })
const eyebrow = css({ marginBottom: '4px' })

const row = css({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  width: '100%',
  paddingBlock: '11px',
  textAlign: 'left',
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
  transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
  _hover: { filter: 'brightness(1.15)' },
  _active: { transform: 'scale(.98)' },
  '& + &': { borderTop: '1px solid rgb(255 255 255 / .07)' },
})

const name = css({ flex: 1, fontSize: '15px', fontWeight: 600, lineHeight: 1.2, whiteSpace: 'nowrap' })

const logPill = css({
  display: 'flex',
  alignItems: 'center',
  height: '30px',
  paddingInline: '12px',
  borderRadius: '15px',
  background: 'rgb(255 255 255 / .08)',
  fontSize: '13px',
  fontWeight: 600,
  lineHeight: 1.2,
})

type EmptyTodayProps = {
  habits: HabitId[]
  /** Opens the Log sheet, on a habit if one was tapped. */
  onLog: (habit?: HabitId) => void
}

/** Today before anything is logged: the habits around a big + button, then quick start. */
export function EmptyToday({ habits, onLog }: EmptyTodayProps) {
  return (
    <>
      <section className={ring}>
        <span className={`${centered} ${dashed}`} aria-hidden />
        {habits.slice(0, RING_ANGLES.length).map((habit, i) => {
          const angle = RING_ANGLES[i]
          return (
            <span
              key={habit}
              className={`${centered} ${ringIcon}`}
              style={{
                transform: `translate(-50%, -50%) rotate(${angle}deg) translate(${RING_RADIUS}px) rotate(${-angle}deg)`,
              }}
            >
              <span className={pop} style={{ animationDelay: `${0.2 + i * 0.08}s` }}>
                <AppIcon habit={habit} size={40} />
              </span>
            </span>
          )
        })}
        <button
          type="button"
          aria-label="Log your first activity"
          className={`${centered} ${logButton}`}
          onClick={() => onLog()}
        >
          <PlusIcon size={26} strokeWidth={2.4} />
        </button>
      </section>

      <div className={`${rise} ${message}`}>
        <h2 className={title}>Nothing logged yet</h2>
        <p className={subtitle}>Your first log today starts your streak.</p>
      </div>

      <section className={quickStart}>
        <SectionHeader variant="eyebrow" className={eyebrow}>
          Quick start
        </SectionHeader>
        {habits.slice(0, 3).map((habit, i) => (
          <button
            key={habit}
            type="button"
            className={`${rise} ${row}`}
            style={{ animationDelay: `${0.3 + i * 0.05}s` }}
            onClick={() => onLog(habit)}
          >
            <AppIcon habit={habit} size={38} />
            <span className={name}>{HABITS[habit].name}</span>
            <span className={logPill}>+ Log</span>
          </button>
        ))}
      </section>
    </>
  )
}
