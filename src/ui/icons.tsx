import type { ReactNode } from 'react'

const star = 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z'

const ICONS = {
  tree: <path d="M12 3l5 6h-2.5l4 5H15l4 4.5H5L9 14H5.5l4-5H7zM12 18.5V22" />,
  gift: <path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 6.5 6 7.5 4s4 0 4.500 3c.5-3 3.500-5 4.500-3S15 7 12 7z" />,
  ticket: <path d="M3 7h18v3a2 2 0 000 4v3H3v-3a2 2 0 000-4zM14 7v2M14 11v2M14 15v2" />,
  bingo: <><circle cx="12" cy="13" r="8" /><circle cx="12" cy="13" r="3.500" /><path d="M10 5V3h4v2" /></>,
  mask: <path d="M4 4h16v7a8 8 0 01-16 0zM8 9h2M14 9h2M8.500 13.500c2 2.500 5 2.500 7 0" />,
  fireworks: <path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.500 5.500l3.500 3.500M15 15l3.500 3.500M18.500 5.500L15 9M9 15l-3.500 3.500" />,
  bell: <path d="M6 17c1.500-2 1-5 2-8a4 4 0 018 0c1 3 .5 6 2 8zM12 5V3M10 20a2 2 0 004 0" />,
  holly: <><path d="M11 12C9 7 6 7 3 6c0 3 1 4 0 6 3 0 5 2 8 0zM13 12c2-5 5-5 8-6 0 3-1 4 0 6-3 0-5 2-8 0z" /><circle cx="12" cy="15.500" r="2" /><circle cx="9.500" cy="18.500" r="2" /><circle cx="14.500" cy="18.500" r="2" /></>,
  snowflake: <path d="M12 2v20M3.500 7l17 10M3.500 17l17-10M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500" />,
  star: <path d={star} />,
  heart: <path d="M12 20s-8-4.800-8-10.500C4 6.500 6 5 8 5s3.200 1 4 2.500C12.800 6 14 5 16 5s4 1.500 4 4.500C20 15.200 12 20 12 20z" />,
  candle: <path d="M9 11h6v10H9zM12 11V9M12 3c2 2 2 4.500 0 5.500C10 7.500 10 5 12 3zM6 21h12" />,
  chair: <path d="M7 3v18M7 12h11M18 12v9M7 3h2" />,
  wheel: <path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600L5.600 18.400" />,
  chat: <path d="M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5" />,
  card: <path d="M3 6h18v13H3zM3 7l9 7 9-7" />,
  shake: <path d="M9 3h6a1.500 1.500 0 011.500 1.500v15A1.500 1.500 0 0115 21H9a1.500 1.500 0 01-1.500-1.500v-15A1.500 1.500 0 019 3zM11 18h2M4 8v8M2 10v4M20 8v8M22 10v4" />,
  drum: <><ellipse cx="12" cy="10" rx="8" ry="3.500" /><path d="M4 10v7c0 2 3.600 3.500 8 3.500s8-1.500 8-3.500v-7M7 3l4 5M17 3l-4 5" /></>,
  speaker: <path d="M4 9v6h4l5 4V5L8 9zM16.500 9a4.500 4.500 0 010 6M19 6.500a8 8 0 010 11" />,
  music: <><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></>,
  paw: <><path d="M12 12c3 0 5.500 3 5.500 5.500 0 3.500-3.500 1.500-5.500 1.500s-5.500 2-5.500-1.500C6.500 15 9 12 12 12z" /><circle cx="5" cy="10" r="1.800" /><circle cx="9" cy="6" r="1.800" /><circle cx="15" cy="6" r="1.800" /><circle cx="19" cy="10" r="1.800" /></>,
  cake: <path d="M4 20h16v-8H4zM4 16c2 2 4 2 5.300 0 1.700 2 3.700 2 5.400 0 1.300 2 3.300 2 5.300 0M12 12V8M12 5.500v.1" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof ICONS

export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>
)

export const SantaHat = () => (
  <svg className="hat" viewBox="0 0 64 56" aria-hidden="true">
    <path className="hat-red" d="M10 42C14 22 26 6 40 8c10 2 14 12 16 24-6-6-10-8-13-7 3 6 5 11 6 17z" />
    <path className="hat-shade" d="M43 25c3 6 5 11 6 17h-9c3-5 4-11 3-17z" />
    <rect className="hat-fur" x="4" y="39" width="50" height="13" rx="6.500" />
    <circle className="hat-fur" cx="55" cy="35" r="7.500" />
  </svg>
)
