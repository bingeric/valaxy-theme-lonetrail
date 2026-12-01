export interface NavItem {
  /** 2-digit index code shown before the label, e.g. "01" */
  code: string
  /** Primary Chinese (or localized) label */
  text: string
  /** Secondary uppercase English telemetry label */
  en: string
  /** Route path or external URL */
  link: string
}

export interface MissionBadge {
  /** Organization / lab header code, e.g. "ORBITAL ARCHIVE // SEC-04" */
  org?: string
  /** Project code name, e.g. "LONE TRAIL" */
  project?: string
  /** Motto shown in footer & specimen strips, e.g. "AD ASTRA" */
  motto?: string
  /** Operator / Author ring badge text, e.g. "LV.120" or "NO.01" */
  badge?: string
  /** Base coordinates displayed in telemetry HUD */
  coordinates?: string
}

export interface HeroConfig {
  /** Small uppercase eyebrow above main hero title */
  eyebrow?: string
  /** Oversized display headline (supports uppercase geometric styling) */
  title?: string
  /** Secondary subtitle line */
  subtitle?: string
  /** Announcement / manifesto paragraph */
  announcement?: string
  /** Status pill text in telemetry card */
  statusLabel?: string
  /** Oversized ghost watermark text behind hero card */
  watermark?: string
}

export interface AudioTrack {
  /** Track display title */
  title: string
  /** Tape / channel index code, e.g. "SIDE-A // 01" */
  code?: string
  /** Artist or source label */
  artist?: string
  /** Optional external MP3/OGG/WAV URL. If omitted, uses built-in ambient space synth signal */
  url?: string
  /** Display duration string, e.g. "03:42" */
  duration?: string
}

export interface LinkItem {
  /** Site / friend name */
  name: string
  /** Telemetry node code, e.g. "NODE-01" */
  code?: string
  /** Target URL */
  url: string
  /** Optional avatar URL */
  avatar?: string
  /** Short description */
  desc: string
  /** Sector / category tag, e.g. "DESIGN" or "ENGINEERING" */
  sector?: string
}

export interface ThemeConfig {
  /** Default color mode on first visit: 'light' (Archival Manual) or 'dark' (Midnight Launchpad) */
  defaultColorMode?: 'light' | 'dark'
  /** CRT scanline & film grain overlay settings */
  crtOverlay?: {
    enabled?: boolean
    defaultOn?: boolean
  }
  /** Render architectural drafting grid backdrop */
  draftingGrid?: boolean
  /** Enable terminal decode / typewriter entrance animation on hero */
  terminalBootAnimation?: boolean
  /** Orbital Ascent loading & route transition curtain settings */
  transition?: {
    enabled?: boolean
    bootOnFirstLoad?: boolean
    speed?: 'fast' | 'normal' | 'cinematic'
  }
  /** Article citation & license card at the bottom of posts */
  citation?: {
    enabled?: boolean
    license?: string
    licenseUrl?: string
  }
  /** Signature 4-color retro mission stripe */
  missionStripeColors?: [string, string, string, string]
  /** Top navigation items */
  nav?: NavItem[]
  /** Mission / author badge identity */
  mission?: MissionBadge
  /** Home Bento hero card configuration */
  hero?: HeroConfig
  /** Cassette mini audio player configuration */
  audio?: {
    enabled?: boolean
    tracks?: AudioTrack[]
  }
  /** Ctrl+K terminal search modal configuration */
  search?: {
    enabled?: boolean
    placeholder?: string
  }
  /** Friend links directory entries (for layout: links) */
  links?: LinkItem[]
  /** Styled comment container wrapper settings */
  comments?: {
    enabled?: boolean
    title?: string
    notice?: string
  }
  /** Industrial footer configuration */
  footer?: {
    since?: number
    /** ISO launch date used to compute live UPTIME days, e.g. '2026-11-30' */
    launchDate?: string
    /** RSS feed link path (defaults to '/feed.xml'; set '' to hide) */
    rssUrl?: string
    motto?: string
    hazardBanner?: string
    powered?: boolean
  }
  /** Posts per page on home layout */
  pageSize?: number
}
