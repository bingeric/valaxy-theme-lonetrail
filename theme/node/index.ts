import type { ThemeConfig } from '../types'

export const defaultThemeConfig: Required<ThemeConfig> = {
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
  nav: [
    { code: '01', text: '终端', en: 'TERMINAL', link: '/' },
    { code: '02', text: '档案', en: 'ARCHIVES', link: '/archives/' },
    { code: '03', text: '标签', en: 'TAGS', link: '/tags/' },
    { code: '04', text: '分区', en: 'SECTORS', link: '/categories/' },
    { code: '05', text: '通联', en: 'LINKS', link: '/links/' },
    { code: '06', text: '关于', en: 'DOSSIER', link: '/about/' },
  ],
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
    announcement: '记录设计、工程与宇宙尺度的观测笔记。采用太空竞赛时代的瑞士网格、卡带触感与双材质档案排版。',
    statusLabel: 'ORBITAL LINK NOMINAL',
    watermark: 'AD ASTRA',
  },
  audio: {
    enabled: true,
    tracks: [
      {
        code: 'SIDE-A // 01',
        title: 'ORBITAL DRIFT (SYNTH)',
        artist: 'TELEMETRY SIGNAL',
        duration: '∞ LOOP',
      },
      {
        code: 'SIDE-A // 02',
        title: 'LAUNCHPAD NOCTURNE',
        artist: 'DEEP SPACE BEACON',
        duration: '∞ LOOP',
      },
      {
        code: 'SIDE-B // 03',
        title: 'ARCHIVAL PULSE 1976',
        artist: 'ANALOG CARRIER',
        duration: '∞ LOOP',
      },
    ],
  },
  search: {
    enabled: true,
    placeholder: 'QUERY ARCHIVE BY TITLE, TAG, OR SECTOR...',
  },
  links: [],
  comments: {
    enabled: true,
    title: 'COMMS LOG // 外部通讯记录',
    notice: '已就绪：在 valaxy.config.ts 中启用 Valaxy 评论插件（如 valaxy-addon-waline 或 valaxy-addon-twikoo）即可自动接入此孤星通讯面板。',
  },
  footer: {
    since: 2026,
    launchDate: '2026-11-30',
    rssUrl: '/feed.xml',
    motto: 'AD ASTRA — 循此苦旅，以达星辰',
    hazardBanner: 'CAUTION // ARCHIVAL TELEMETRY TERMINAL · DO NOT OBSTRUCT OPTICAL SENSORS',
    powered: true,
  },
  pageSize: 6,
}

export function defineThemeConfig(config: ThemeConfig): ThemeConfig {
  return config
}

export type { ThemeConfig }
