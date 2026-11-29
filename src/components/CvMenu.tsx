import { useEffect, useId, useRef, useState } from 'react'
import { portfolioData } from '../data/portfolio'

interface CvMenuProps {
  tone: 'dark' | 'light'
}

const TRACK_CVS = [
  { label: 'Full-Stack CV', note: 'Full-Stack & Cloud', key: 'fullstack' },
  { label: 'AI Engineer CV', note: 'Applied AI & RAG', key: 'ai' },
  { label: 'Mobile Developer CV', note: 'Flutter · Play & App Store', key: 'mobile' },
] as const

export default function CvMenu({ tone }: CvMenuProps) {
  const { cvs } = portfolioData.profile
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className="cv-wrap">
      <button
        type="button"
        className={tone === 'dark' ? 'btn-vanilla' : 'btn-fill'}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        Download CV
        <svg className="chev" data-open={open} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M2 4l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id={menuId} role="menu" hidden={!open} className="cv-menu">
        {TRACK_CVS.map((cv) => (
          <a key={cv.key} role="menuitem" href={cvs[cv.key]} download onClick={() => setOpen(false)}>
            <span className="cv-label">{cv.label}</span>
            <span className="cv-note">{cv.note}</span>
          </a>
        ))}
      </div>
    </div>
  )
}
