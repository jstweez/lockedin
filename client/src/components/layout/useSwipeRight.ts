import { useEffect, useRef } from 'react'

const DECIDE = 10 // pixels before it's clear whether the finger is going sideways or up and down
const DISTANCE = 50 // pixels to the right that count as a swipe

/** Whether a touch here belongs to something else: a field, a slider, or a row that scrolls sideways. */
function belongsElsewhere(target: EventTarget | null): boolean {
  for (let node = target instanceof Element ? target : null; node; node = node.parentElement) {
    if (node.matches('input, textarea, select, [role="slider"], [contenteditable="true"]')) return true
    const { overflowX } = getComputedStyle(node)
    if ((overflowX === 'auto' || overflowX === 'scroll') && node.scrollWidth > node.clientWidth) return true
  }
  return false
}

/**
 * Runs `action` when a finger swipes right across the screen, such as to open the sidebar.
 * Only touches count, not a mouse, and not while a popup is open.
 */
export function useSwipeRight(action: () => void, enabled: boolean) {
  const run = useRef(action)
  useEffect(() => {
    run.current = action
  }, [action])

  useEffect(() => {
    if (!enabled) return
    let start: { x: number; y: number } | null = null
    let sideways = false

    function down(event: TouchEvent) {
      const touch = event.touches[0]
      const popupOpen = document.querySelector('[role="dialog"], [role="alertdialog"]')
      start = event.touches.length === 1 && !popupOpen && !belongsElsewhere(event.target) ? { x: touch.clientX, y: touch.clientY } : null
      sideways = false
    }

    function move(event: TouchEvent) {
      if (!start) return
      const dx = event.touches[0].clientX - start.x
      const dy = event.touches[0].clientY - start.y
      if (!sideways) {
        if (Math.abs(dx) < DECIDE && Math.abs(dy) < DECIDE) return
        // Scrolling the page, or going left: not a swipe.
        if (dx <= 0 || Math.abs(dy) > dx * 0.7) {
          start = null
          return
        }
        sideways = true
      }
      if (dx > DISTANCE) {
        start = null
        run.current()
      }
    }

    function up() {
      start = null
    }

    window.addEventListener('touchstart', down, { passive: true })
    window.addEventListener('touchmove', move, { passive: true })
    window.addEventListener('touchend', up)
    window.addEventListener('touchcancel', up)
    return () => {
      window.removeEventListener('touchstart', down)
      window.removeEventListener('touchmove', move)
      window.removeEventListener('touchend', up)
      window.removeEventListener('touchcancel', up)
    }
  }, [enabled])
}
