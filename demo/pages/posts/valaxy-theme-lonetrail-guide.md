---
title: valaxy-theme-lonetrail 配置与主题使用手册
date: 2026-11-15
categories: 工程指南
tags:
  - Valaxy
  - 主题配置
  - TypeScript
description: 一份面向博客作者的完整配置清单：涵盖主题安装、首页 Bento 控制台定制、卡带歌单、友链通联录与 Valaxy 评论插件接入。
---

本篇文档整理了 `valaxy-theme-lonetrail` 的常用配置方式，方便你在几分钟内将这套《孤星》视觉体系定制成属于自己的个人知识档案库。

<!-- more -->

## 基础启用方式

在你的 Valaxy 博客目录安装主题后，编辑 `valaxy.config.ts` 并指定 `theme: 'lonetrail'`：

```ts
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
    mission: {
      org: 'YOUR LAB // SEC-01',
      project: 'STARLIGHT LOG',
      badge: 'LV.99',
      coordinates: '31.23°N 121.47°E',
    },
  },
})
```

## 自定义卡带歌单与外链音频

卡带播放器默认内置三段零依赖的 Web Audio 柔和太空环境音轨；如果你希望播放自己的 MP3 / OGG 歌单，只需在 `themeConfig.audio.tracks` 中填入 `url` 即可：

```ts
audio: {
  enabled: true,
  tracks: [
    {
      code: 'SIDE-A // 01',
      title: 'AD ASTRA (OST)',
      artist: 'ARCHIVE TAPE',
      url: '/audio/ad-astra.mp3',
      duration: '04:12',
    },
  ],
}
```

## 接入评论插件与自定义字体

### 1. 评论区插槽

主题文章页底部与友链页均预置了孤星通讯日志外壳 `<LtCommentPanel />`。你可以直接在 Valaxy 站点中安装并启用官方生态插件（例如 `valaxy-addon-waline` 或 `valaxy-addon-twikoo`），并在 `site.config.ts` 中开启 `comment.enable = true`。

### 2. 覆盖自定义商用字体

如果你手头有 `ITC Avant Garde`、`Helvetica Neue` 或本地子集化的 `思源黑体`，只需在博客自己的 `styles/index.css` 中覆盖三个 CSS 变量即可无缝接管全站排版：

```css
:root {
  --lt-font-display: 'ITC Avant Garde Gothic', 'Jost', sans-serif;
  --lt-font-sans: 'Helvetica Neue', 'Archivo', 'Source Han Sans SC', sans-serif;
  --lt-font-mono: 'Space Mono', 'JetBrains Mono', monospace;
}
```

::: tip 快捷键小贴士
在任意页面按下 `Ctrl + K`（macOS 为 `Cmd + K`），即可立即唤起 **终端档案检索弹窗**，支持方向键选择与回车直达目标文章。
:::
