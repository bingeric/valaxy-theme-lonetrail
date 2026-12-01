import { defineValaxyTheme } from 'valaxy'
import { defaultThemeConfig } from './node'
import type { ThemeConfig } from './types'

export default defineValaxyTheme<ThemeConfig>({
  themeConfig: defaultThemeConfig,
})
