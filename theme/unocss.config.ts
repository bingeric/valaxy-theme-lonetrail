import {
  defineConfig,
  presetAttributify,
  presetIcons,
  presetWind3,
} from 'unocss'

export default defineConfig({
  presets: [
    presetWind3(),
    presetAttributify(),
    presetIcons({
      scale: 1.15,
      warn: false,
    }),
  ],
  theme: {
    colors: {
      lt: {
        canvas: 'var(--lt-bg-canvas)',
        paper: 'var(--lt-bg-paper)',
        console: 'var(--lt-bg-console)',
        ink: 'var(--lt-text-primary)',
        muted: 'var(--lt-text-muted)',
        vermilion: 'var(--lt-accent-vermilion)',
        amber: 'var(--lt-accent-amber)',
      },
    },
    fontFamily: {
      display: 'var(--lt-font-display)',
      sans: 'var(--lt-font-sans)',
      mono: 'var(--lt-font-mono)',
    },
  },
  shortcuts: [
    ['lt-mono-label', 'font-mono text-[11px] uppercase tracking-[0.12em] leading-none'],
    ['lt-btn-mech', 'inline-flex items-center gap-2 border border-[var(--lt-border-strong)] px-3 py-1.5 font-mono text-xs uppercase tracking-[0.1em] transition-all duration-180 cursor-pointer select-none'],
  ],
})
