import type { UniversityId } from '../../types/thesis'

/**
 * ThesisHub Architectural Bridge Mark (48x48 Swiss grid, built per make-logo skill rules).
 * Reads cleanly at 16px, 24px, and 48px in both light and dark Notion themes.
 */
export function ThesisHubLogo({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      role="img"
      aria-label="ThesisHub logo"
      className="shrink-0"
    >
      <rect width="48" height="48" rx="10" fill="var(--surface-inverse)" />
      <rect x="7" y="10" width="22" height="7" rx="1.5" fill="var(--text-inverse)" />
      <rect x="14.5" y="15" width="7" height="23" rx="1.5" fill="var(--text-inverse)" />
      <rect x="33" y="10" width="7" height="28" rx="1.5" fill="var(--text-inverse)" />
      <rect x="24" y="21.5" width="11" height="6.5" rx="1.5" fill="var(--accent-primary)" />
    </svg>
  )
}

/**
 * Clean rounded-rectangle sidebar toggle symbol with solid filled left pane.
 */
export function SidebarToggleIcon({ open = true }: { open?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2"
        y="3"
        width="16"
        height="14"
        rx="3.2"
        stroke="currentColor"
        strokeWidth="1.65"
      />
      <path
        d="M5.2 3.8H7.8V16.2H5.2C3.87 16.2 2.8 15.13 2.8 13.8V6.2C2.8 4.87 3.87 3.8 5.2 3.8Z"
        fill="currentColor"
        fillOpacity={open ? 1 : 0.35}
      />
    </svg>
  )
}

const BASE = import.meta.env.BASE_URL

const OFFICIAL_LOGOS: Record<
  UniversityId,
  {
    src: string
    alt: string
    invertInDark: boolean
    wide: boolean
  }
> = {
  usi: {
    src: `${BASE}logos/usi.svg`,
    alt: 'USI Lugano logo',
    invertInDark: true,
    wide: false,
  },
  idsia: {
    src: `${BASE}logos/idsia.png`,
    alt: 'IDSIA USI-SUPSI logo',
    invertInDark: false,
    wide: false,
  },
  eth: {
    src: `${BASE}logos/eth.svg`,
    alt: 'ETH Zurich logo',
    invertInDark: true,
    wide: true,
  },
  epfl: {
    src: `${BASE}logos/epfl.svg`,
    alt: 'EPFL logo',
    invertInDark: false,
    wide: true,
  },
}

/**
 * Renders the real official logo of USI Lugano, IDSIA, ETH Zurich, or EPFL
 * with smooth framing and full Light + Dark mode legibility.
 */
export function UniversityLogo({
  universityId,
  variant = 'card',
}: {
  universityId: UniversityId
  variant?: 'pill' | 'card'
}) {
  const logo = OFFICIAL_LOGOS[universityId]
  const darkClass = logo.invertInDark ? 'logo-invert-dark' : ''

  if (variant === 'pill') {
    return (
      <img
        src={logo.src}
        alt={logo.alt}
        loading="lazy"
        className={`shrink-0 object-contain ${
          logo.wide ? 'h-3.5 max-w-[54px]' : 'h-4 w-4 rounded-[3px]'
        } ${darkClass}`.trim()}
      />
    )
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--surface-subtle)] ${
        logo.wide ? 'h-9 px-2.5' : 'h-9 w-9 p-1.5'
      }`}
    >
      <img
        src={logo.src}
        alt={logo.alt}
        loading="lazy"
        className={`object-contain ${
          logo.wide ? 'h-3.5 max-w-[68px]' : 'h-6 w-6 rounded-[3px]'
        } ${darkClass}`.trim()}
      />
    </span>
  )
}
