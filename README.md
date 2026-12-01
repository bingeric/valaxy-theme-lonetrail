# valaxy-theme-lonetrail

> **AD ASTRA — 循此苦旅，以达星辰。**
> 一套灵感源自《明日方舟》四周年活动 **《孤星》（Lone Trail）**、1976 年 **NASA 视觉标准手册** 与 **卡带未来主义（Cassette Futurism）** 的 Valaxy 博客主题。

---

## 交接与维护文档

- **人类开发者 / 团队接手**：请阅读 [HANDOFF.md](./HANDOFF.md)（包含四支参考视频溯源、架构图谱、定制指南、npm 发布与静态部署步骤）。
- **AI 编程助手接手**：请先阅读 [AGENTS.md](./AGENTS.md)（包含 Valaxy 1.6.x 主题约定、设计系统铁律、pnpm v11/Windows 环境注意点与发版前检查清单）。

---

## 核心特性


- **双材质 & 双形态视觉体系**：默认「档案日间模式」（暖象牙米白底材 `#ECE5D6` + 局部深炭灰控制台 Bento 卡片碰撞），顶部实体机械拨片一键切换「深夜发射场模式」（深空炭黑 `#0E1116` + 琥珀金/朱红 HUD）。
- **12 栏不对称 Bento 控制台首页**：圆形轨道头像环操作员卡 + 终端数据解码主宣言卡 + 超大朱红焦距数字点阵遥测卡 + 深/浅交错文章标本流。
- **纯黑双语标本元数据条**：致敬太空时代字体标本卡，`1px` 竖线精密切分 `DATE | 发布` · `SECTOR | 分类` · `ACCESS | 索引`。
- **高沉浸卡带未来交互**：
  - 首屏终端解码入场动效（自动尊重 `prefers-reduced-motion`）；
  - 顶栏可一键开关的微弱 **CRT 扫描线 + 纸张颗粒图层**；
  - 左下角随页面滚动实时跳变的 **轨道高度 / 经纬度坐标 HUD**；
  - 右下角常驻双卷轴 **卡带迷你音频播放器**（跨页面切换不断播，支持自定义外链音频并内置零依赖 Web Audio 演示轨道）。
- **全套实用博客模块**：
  - `Ctrl+K` / `Cmd+K` **终端即时搜索弹窗**；
  - 文章双栏阅读器 + **SVG 同心圆阅读进度目录（TOC）**；
  - 终端机壳风格代码块 + **语言铭牌与一键复制**；
  - 胶片边框文章封面与 **全屏光学图片灯箱**；
  - 完整布局覆盖：`home` / `post` / `archives` / `tags` / `categories` / `links`（航天通联录友链页） / `page` / `404`；
  - 预留孤星通讯日志评论区面板（`<LtCommentPanel />`）。
- **国内友好本地字体打包**：通过 `@fontsource/jost`、`@fontsource/archivo` 与 `@fontsource/space-mono` 本地打包拉丁几何/瑞士/等宽字体，搭配系统中文黑体栈，零外网阻塞且支持 CSS 变量自由覆盖。

---

## 目录结构

```text
valaxy-theme-lonetrail/
├── theme/                 # 可独立复用的 Valaxy 主题包 (valaxy-theme-lonetrail)
│   ├── App.vue            # 全局常驻层（轨道背景、CRT、搜索、灯箱、卡带播放器）
│   ├── components/        # LtHeader, LtHeroBento, LtPostCard, LtTocTelemetry 等组件
│   ├── composables/       # 主题配置、日夜/CRT 状态、滚动遥测、终端解码、搜索与灯箱
│   ├── layouts/           # default, home, post, archives, tags, categories, links, page, 404
│   ├── node/              # 默认主题配置与 Node 入口
│   ├── styles/            # vars.css, base.scss, grid-crt.scss, markdown.scss
│   ├── types/             # TypeScript ThemeConfig 类型定义
│   ├── valaxy.config.ts   # Valaxy 主题默认注册入口
│   └── unocss.config.ts   # UnoCSS 主题原子配置
├── demo/                  # 内置中文演示预览站点
│   ├── pages/             # 全套页面与 4 篇示范文章
│   ├── public/covers/     # 矢量航天封面图版
│   ├── site.config.ts
│   └── valaxy.config.ts
├── pnpm-workspace.yaml
└── package.json
```

---

## 快速本地预览

```bash
# 1. 安装依赖
pnpm install

# 2. 启动演示站开发服务器
pnpm dev

# 3. 生产静态站点构建
pnpm build
```

---

## 在你的 Valaxy 博客中使用

在博客的 `valaxy.config.ts` 中启用并按需定制：

```ts
import { defineValaxyConfig } from 'valaxy'
import type { ThemeConfig } from 'valaxy-theme-lonetrail/types'

export default defineValaxyConfig<ThemeConfig>({
  theme: 'lonetrail',
  themeConfig: {
    defaultColorMode: 'light',
    crtOverlay: { enabled: true, defaultOn: true },
    draftingGrid: true,
    terminalBootAnimation: true,
    transition: {
      enabled: true,
      bootOnFirstLoad: true,
      speed: 'cinematic', // 'fast' | 'normal' | 'cinematic'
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
      badge: 'LV.120',
      coordinates: '38.89°N 77.03°W',
    },
    footer: {
      since: 2026,
      launchDate: '2026-11-30',
      rssUrl: '/feed.xml',
      motto: 'AD ASTRA — 循此苦旅，以达星辰',
      powered: true,
    },
    links: [
      {
        code: 'NODE-01',
        name: 'Valaxy Official',
        url: 'https://valaxy.site',
        desc: '下一代静态博客框架',
        sector: 'FRAMEWORK',
      },
    ],
  },
})
```
