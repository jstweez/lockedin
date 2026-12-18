import { type ReactNode, useEffect, useRef } from 'react'
import { css } from 'styled-system/css'
import { ReminderDemo, ScoreDemo, StreakDemo, WidgetsDemo } from '../components/landing/Demos'
import { HabitGrid } from '../components/landing/HabitGrid'
import { ButtonLink } from '../components/ui/Button'
import { Wordmark } from '../components/ui/Logo'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TextLink } from '../components/ui/TextLink'
import { rise } from '../components/ui/motion'

const page = css({ maxWidth: '430px', marginInline: 'auto', overflowX: 'hidden' })

const header = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingTop: 'max(22px, env(safe-area-inset-top))',
  paddingInline: '22px',
})

const section = css({ paddingInline: '24px', display: 'flex', flexDirection: 'column', gap: '14px' })
const hero = css({ paddingTop: '34px' })
const heroTitle = css({ fontFamily: 'serif', fontSize: '46px', fontWeight: 500, lineHeight: 1.02, letterSpacing: '-.025em' })
const heroText = css({ color: 'subtle', fontSize: '16px', lineHeight: 1.5 })
const grid = css({ marginTop: '26px', paddingInline: '24px' })
const cta = css({ marginTop: '30px' })
const note = css({ textAlign: 'center', color: 'muted', fontSize: '12px' })

// Below the first screen, each section waits until it scrolls into view, then its parts rise
// in one after another. Until then its animations are paused on their first frame (hidden).
const reveal = css({
  '& > *': { animation: 'rise .6s token(easings.smooth) backwards', animationDelay: 'var(--reveal-delay, 0s)' },
  '& > *:nth-child(2)': { animationDelay: 'calc(var(--reveal-delay, 0s) + .08s)' },
  '& > *:nth-child(3)': { animationDelay: 'calc(var(--reveal-delay, 0s) + .16s)' },
  '& > *:nth-child(4)': { animationDelay: 'calc(var(--reveal-delay, 0s) + .24s)' },
  '&:not([data-shown]), &:not([data-shown]) *': { animationPlayState: 'paused' },
})

const feature = css({ marginTop: '84px' })
const featureText = css({ color: 'subtle', fontSize: '15px', lineHeight: 1.5 })

const footer = css({
  paddingTop: '96px',
  paddingInline: '24px',
  paddingBottom: 'calc(48px + env(safe-area-inset-bottom))',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '14px',
  textAlign: 'center',
})
const quietLink = css({ fontSize: '14px' })

type FeatureProps = { label: string; color: string; title: ReactNode; text?: string; children: ReactNode }

function Feature({ label, color, title, text, children }: FeatureProps) {
  return (
    <section className={`${section} ${feature} ${reveal}`} data-reveal>
      <SectionHeader variant="eyebrow" style={{ color }}>
        {label}
      </SectionHeader>
      <SectionHeader variant="display">{title}</SectionHeader>
      {children}
      {text && <p className={featureText}>{text}</p>}
    </section>
  )
}

// The first screen's timing, top to bottom, in seconds.
const HERO_AT = 0.08
const GRID_AT = 0.16
const CTA_AT = 0.6
// Sections already on screen when the page opens follow on after the button, one by one.
const FIRST_REVEAL_AT = 0.75
const REVEAL_STEP = 0.12

/** Shows each [data-reveal] section once it scrolls into view, staggering any that arrive together. */
function useRevealOnScroll() {
  const pageRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const opened = performance.now()
    const observer = new IntersectionObserver(
      (entries) => {
        const arriving = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        // Right after the page opens, wait for the first screen to finish coming in.
        const base = performance.now() - opened < 500 ? FIRST_REVEAL_AT : 0
        arriving.forEach((entry, i) => {
          const element = entry.target as HTMLElement
          element.style.setProperty('--reveal-delay', `${(base + i * REVEAL_STEP).toFixed(2)}s`)
          element.dataset.shown = ''
          observer.unobserve(element)
        })
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    pageRef.current?.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])
  return pageRef
}

/** What someone sees before signing in: what the app does, and a way in. */
export function LandingPage() {
  const pageRef = useRevealOnScroll()
  return (
    <div ref={pageRef} className={page}>
      <header className={`${rise} ${header}`}>
        <Wordmark size="md" />
        <ButtonLink to="/sign-in" variant="outline">
          Sign in
        </ButtonLink>
      </header>

      <section className={`${rise} ${section} ${hero}`} style={{ animationDelay: `${HERO_AT}s` }}>
        <h1 className={heroTitle}>
          Your year,
          <br />
          one square
          <br />
          at a time.
        </h1>
        <p className={heroText}>Code, chess, Spanish, the gym. Log it when you do it and watch the whole thing fill in.</p>
      </section>

      <HabitGrid start={GRID_AT} className={grid} />

      <section className={`${rise} ${section} ${cta}`} style={{ animationDelay: `${CTA_AT}s` }}>
        <ButtonLink to="/sign-up" shine>
          Start your streak
        </ButtonLink>
        <p className={note}>Free. Lives on your iPhone home screen.</p>
      </section>

      <Feature label="Streaks" color="#e5484d" title="Don't break the chain.">
        <StreakDemo />
      </Feature>

      <Feature
        label="Reminders"
        color="#e9a23b"
        title="It notices before you do."
        text="One ping when a streak is at risk. Not ten."
      >
        <ReminderDemo />
      </Feature>

      <Feature
        label="Lock-in score"
        color="#22c55e"
        title={
          <>
            One number for how
            <br />
            locked in you are.
          </>
        }
      >
        <ScoreDemo />
      </Feature>

      <Feature
        label="Widgets"
        color="#9b8cf2"
        title={
          <>
            Track what you
            <br />
            actually care about.
          </>
        }
        text="Chess.com and GitHub sync on their own."
      >
        <WidgetsDemo />
      </Feature>

      <footer className={`${footer} ${reveal}`} data-reveal>
        <SectionHeader variant="display">Day 1 is today.</SectionHeader>
        <ButtonLink to="/sign-up">Create your account</ButtonLink>
        <TextLink to="/sign-in" tone="quiet" className={quietLink}>
          I already have an account
        </TextLink>
      </footer>
    </div>
  )
}
