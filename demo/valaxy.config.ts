import { defineValaxyConfig } from 'valaxy'
import type { ThemeConfig } from 'valaxy-theme-lonetrail/types'

export default defineValaxyConfig<ThemeConfig>({
  theme: 'lonetrail',

  themeConfig: {
    defaultColorMode: 'light',
    crtOverlay: {
      enabled: true,
      defaultOn: true,
    },
    draftingGrid: true,
    terminalBootAnimation: true,
    transition: {
      enabled: true,
      bootOnFirstLoad: true,
      speed: 'cinematic',
    },
    citation: {
      enabled: true,
      license: 'CC BY-NC-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
    },
    missionStripeColors: ['#4C5A68', '#7A7F4E', '#D2A85E', '#A8432F'],
    mission: {
      org: 'ORBITAL ARCHIVE // SEC-04',
      project: 'LONE TRAIL',
      motto: 'AD ASTRA — PER ASPERA',
      badge: 'LV.120',
      coordinates: '38.89°N 77.03°W',
    },
    hero: {
      eyebrow: 'PUBLICATION SPECIMEN // RETRO-FUTURISM LOG',
      title: 'LONE TRAIL',
      subtitle: '循此苦旅，以达星辰 // AD ASTRA',
      announcement: '以 1976 NASA 视觉规范、瑞士国际主义网格与卡带未来主义实体触感重塑个人博客。米白档案纸面与深炭灰遥测终端碰撞，支持光闸日夜拨片、护眼胶片纸纹与卡带音频甲板。',
      statusLabel: 'ORBITAL LINK NOMINAL',
      watermark: 'AD ASTRA',
    },
    links: [
      {
        code: 'NODE-01',
        name: 'Valaxy Official',
        url: 'https://valaxy.site',
        desc: '下一代静态博客框架，基于 Vite、Vue 3 与 UnoCSS 构建。',
        sector: 'FRAMEWORK',
      },
      {
        code: 'NODE-02',
        name: 'NASA Standards 1976',
        url: 'https://standardsmanual.com',
        desc: 'Danne & Blackburn 1976 年航天视觉标准手册，NASA-punk 的设计原点。',
        sector: 'DESIGN',
      },
      {
        code: 'NODE-03',
        name: 'Swiss Typographic Lab',
        url: 'https://fonts.google.com',
        desc: '国际主义无衬线字体、几何字形与工程等宽字体的标本索引站。',
        sector: 'TYPOGRAPHY',
      },
      {
        code: 'NODE-04',
        name: 'Orbital Telemetry Relay',
        url: 'https://unocss.dev',
        desc: '即时按需原子化 CSS 引擎，为精密工程栅格提供零负担底层支持。',
        sector: 'ENGINEERING',
      },
    ],
    footer: {
      since: 2026,
      launchDate: '2026-11-30',
      rssUrl: '/feed.xml',
      motto: 'AD ASTRA — 循此苦旅，以达星辰',
      hazardBanner: 'CAUTION // ARCHIVAL TELEMETRY TERMINAL · RETRO-FUTURISM EDITION',
      powered: true,
    },
    pageSize: 6,
  },
})
