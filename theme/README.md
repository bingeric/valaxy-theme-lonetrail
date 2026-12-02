# valaxy-theme-lonetrail

> **AD ASTRA — 循此苦旅，以达星辰。**
> An Arknights *Lone Trail* (明日方舟《孤星》) & 1976 NASA-punk inspired cassette-futurism theme for [Valaxy](https://valaxy.site).

## Installation

```bash
# Via GitHub (pnpm subdirectory protocol)
pnpm add "github:bingeric/valaxy-theme-lonetrail#path:theme"

# Or via npm (once published)
pnpm add valaxy-theme-lonetrail
```

## Quick Config (`valaxy.config.ts`)

```ts
import { defineValaxyConfig } from 'valaxy'
import type { ThemeConfig } from 'valaxy-theme-lonetrail/types'

export default defineValaxyConfig<ThemeConfig>({
  theme: 'lonetrail',
  themeConfig: {
    defaultColorMode: 'light',
    transition: {
      enabled: true,
      bootOnFirstLoad: true,
      speed: 'cinematic',
    },
  },
})
```

For full installation steps, page templates, customization guide, and handoff docs, see the repository [README.md](https://github.com/bingeric/valaxy-theme-lonetrail#readme).

## License

- Theme code: MIT
- Bundled Latin fonts (`@fontsource/jost`, `@fontsource/archivo`, `@fontsource/space-mono`): SIL OFL-1.1
