# valaxy-theme-lonetrail

> **AD ASTRA — 循此苦旅，以达星辰。**
> 一套灵感源自《明日方舟》四周年活动 **《孤星》（Lone Trail）**、1976 年 **NASA 视觉标准手册**、**瑞士国际主义网格** 与 **卡带未来主义（Cassette Futurism）** 的 Valaxy 博客主题。

---

## 核心特性

- **双材质 & 双形态视觉体系**：默认「档案日间模式（`DAY`）」（暖象牙米白底材 `#ECE5D6` + 局部深炭灰控制台 Bento 卡片碰撞），顶部实体机械拨片支持 **双方向光闸过渡** 一键切换至「深夜发射场模式（`NGT`）」（深空炭黑 `#0E1116` + 琥珀金/朱红 HUD）。
- **昼夜联动「黎明轨道升空」加载与切屏动画**：左右双开航天发射井舱门（内缝纵向四色复古任务条纹）+ 中央垂直发射光柱与攀升菱形核心 + 三道大气层星轨弧线依次点亮 + 实时滚动高度计，自动跟随 `DAY / NGT` 配色，且可在 `valaxy.config.ts` 中自由调节 `fast / normal / cinematic` 三档速率或开关。
- **12 栏不对称 Bento 控制台首页**：圆形轨道头像环操作员卡 + 终端解码主宣言卡（双描边重影错位）+ 机械滚轮计数超大朱红遥测卡 + 首页快捷分区筛选条与深/浅交错文章标本流。
- **护眼胶片质感与精密微动效**：
  - 顶栏可一键开关的护眼 **胶片纸纹 + 柔和边缘暗角（`FILM: ON / OFF`）**，正文区零横纹摩尔纹干扰；
  - 跨页平滑滑移的顶栏 **游标卡尺朱红指示条**；
  - 右上角星轨雷达扫描 + 巡航卫星光点 + 鼠标阻尼微视差（闲置自动休眠零耗电）；
  - 封面四角光学取景框收缩对焦、四角 `+` 准星 `90°` 锁定、左下角实时滚动轨道坐标 HUD 与右下角常驻双卷轴 **卡带迷你播放器**（跨页不断播，支持静音与自定义 MP3/OGG 歌单）。
- **全套实用博客模块**：
  - `Ctrl+K` / `Cmd+K` **终端即时搜索弹窗**（关键词朱红高亮 + 摘要预览）；
  - 桌面端吸顶 **SVG 同心圆阅读进度目录** + 移动端 `< 1024px` 可折叠 `INDEX // 章节目录`；
  - 文章中英字数与预计阅读分钟估算、顶栏 `2px` 实时阅读进度轨道线、`h2` 章节朱红标尺滚入打标；
  - 正文插图自动生成纯黑 **`FIG.01` 胶片图注** 与点击 **全屏光学图片灯箱**；
  - 终端机壳代码块一键复制、文末 **档案版权与 `COPY LINK` 引用卡**、孤星通讯日志评论插槽（`<LtCommentPanel />`）、RSS 订阅入口与 `UPTIME` 运行天数遥测；
  - 完整 9 套页面布局：`home` / `post` / `archives` / `tags` / `categories` / `links` / `page` / `default` / `404`。
- **免费可商用本地字体打包**：通过 `@fontsource` 仅打包拉丁子集开源字体（`Jost` · `Archivo` · `Space Mono`，均为 **SIL OFL-1.1**），搭配系统中文黑体栈，国内与离线环境秒开、零版权风险。

---

## 主题安装教程

> 环境要求：**Node.js >= 22.12.0**、**pnpm >= 10**、**Valaxy >= 0.20.0**（已在 Valaxy `1.6.3` 完整验证）。

### 方式一：在已有 Valaxy 博客中安装（推荐）

#### 1. 安装主题包

**从 GitHub 直接安装（立即可用，使用 pnpm 子目录协议）：**
```bash
pnpm add "github:bingeric/valaxy-theme-lonetrail#path:theme"
```

*(若主题后续已发布至 npm，也可直接运行 `pnpm add valaxy-theme-lonetrail`；或将本仓库克隆至同级目录后在 `package.json` 中使用 `"valaxy-theme-lonetrail": "file:../valaxy-theme-lonetrail/theme"`。)*

#### 2. 启用主题并配置 `valaxy.config.ts`

在你的博客根目录编辑 `valaxy.config.ts`：

```ts
import { defineValaxyConfig } from 'valaxy'
import type { ThemeConfig } from 'valaxy-theme-lonetrail/types'

export default defineValaxyConfig<ThemeConfig>({
  theme: 'lonetrail',
  themeConfig: {
    defaultColorMode: 'light', // 'light' (档案日间) | 'dark' (深夜发射场)
    crtOverlay: {
      enabled: true,
      defaultOn: true, // 默认开启护眼胶片纸纹与边缘柔暗角
    },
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
      motto: 'AD ASTRA — 循此苦旅，以达星辰',
      badge: 'LV.120',
      coordinates: '38.89°N 77.03°W',
    },
    hero: {
      eyebrow: 'PUBLICATION SPECIMEN // RETRO-FUTURISM LOG',
      title: 'LONE TRAIL',
      subtitle: '循此苦旅，以达星辰 // AD ASTRA',
      announcement: '在这里写你的博客简介与观测宣言。',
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
          // 留空 url 即使用内置零依赖太空环境音；填入 '/audio/bgm.mp3' 即可播放自定义音轨
          duration: '∞ LOOP',
        },
      ],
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
    footer: {
      since: 2026,
      launchDate: '2026-11-30', // 用于计算底部 UPTIME // DAY XXX
      rssUrl: '/feed.xml',      // 留空 '' 可隐藏 RSS 入口
      motto: 'AD ASTRA — 循此苦旅，以达星辰',
      powered: true,
    },
    pageSize: 6,
  },
})
```

#### 3. 配置站点基本信息 `site.config.ts`

```ts
import { defineSiteConfig } from 'valaxy'

export default defineSiteConfig({
  url: 'https://your-domain.com/',
  lang: 'zh-CN',
  title: 'LONE TRAIL ARCHIVE',
  subtitle: '循此苦旅，以达星辰 // AD ASTRA',
  description: '个人技术与设计观测档案库。',
  author: {
    name: 'YOUR NAME',
    avatar: '/avatar.svg', // 建议放到博客的 public/ 目录下
    intro: '一句话自我介绍。',
  },
  social: [
    { name: 'GitHub', link: 'https://github.com/your-id', icon: 'i-ri-github-line' },
  ],
})
```

#### 4. 创建功能路由页面（`pages/` 目录）

为了匹配顶栏 6 个默认导航入口，请在博客 `pages/` 目录下创建对应页面文件（仅需 Frontmatter）：

| 文件路径 | 内容 |
| :--- | :--- |
| `pages/index.md` | `---`<br>`layout: home`<br>`title: 首页`<br>`---` |
| `pages/archives/index.md` | `---`<br>`layout: archives`<br>`title: 归档`<br>`---` |
| `pages/tags/index.md` | `---`<br>`layout: tags`<br>`title: 标签`<br>`---` |
| `pages/categories/index.md` | `---`<br>`layout: categories`<br>`title: 分区`<br>`---` |
| `pages/links/index.md` | `---`<br>`layout: links`<br>`title: 通联录`<br>`---`（下方可附带友链申请说明正文） |
| `pages/about/index.md` | `---`<br>`layout: page`<br>`title: 关于`<br>`---`（下方写个人介绍正文） |

#### 5. 写作文章 Frontmatter 示例（`pages/posts/hello.md`）

```markdown
---
title: 我的第一篇轨道日志
date: 2026-12-01
categories: 视觉系统
tags:
  - 孤星
  - Valaxy
top: 1                              # 可选：置顶，首页将以宽幅深炭灰遥测卡展示
cover: /covers/orbital-specimen.svg # 可选：封面图，自动加胶片边框与光学取景框
description: 文章摘要，将显示在首页卡片与搜索结果中。
---

正文内容写在这里……

<!-- more -->

![插图说明文字](/images/sample.png)
```

---

### 方式二：从零新建 Valaxy 博客

```bash
# 1. 创建全新的 Valaxy 项目
pnpm create valaxy my-lonetrail-blog
cd my-lonetrail-blog

# 2. 安装孤星主题
pnpm add "github:bingeric/valaxy-theme-lonetrail#path:theme"

# 3. 按「方式一」第 2~4 步更新 valaxy.config.ts、site.config.ts 与 pages/

# 4. 启动本地预览
pnpm dev
```

---

### 方式三：直接克隆本仓库运行演示站（二次开发 / 直接建站）

```bash
git clone https://github.com/bingeric/valaxy-theme-lonetrail.git
cd valaxy-theme-lonetrail

# 安装依赖
pnpm install

# 启动本地开发预览
pnpm dev

# 生产静态预渲染构建（SSG）
pnpm --dir demo exec valaxy build --ssg

# 本地预览生产静态产物
pnpm preview
```

> **Windows / pnpm v11 提示**：本仓库根目录的 `pnpm-workspace.yaml` 已配置 `allowBuilds` 放行 `esbuild` 与 `@parcel/watcher`。如果你在个人博客中遇到代理报错，请确认 `HTTP_PROXY` / `HTTPS_PROXY` 使用 `http://` 协议而非 `socks5://`。

---

## 目录结构

```text
valaxy-theme-lonetrail/
├── AGENTS.md                 # AI 编程助手架构与维护指南
├── HANDOFF.md                # 人类开发者 / 团队完整交接手册
├── README.md                 # 安装与使用说明（本文件）
├── LICENSE                   # MIT 开源协议
├── theme/                    # 📦 可独立复用的 Valaxy 主题包 (valaxy-theme-lonetrail)
│   ├── App.vue               # 全局常驻层（星轨背景、升空转场、护眼胶片、搜索、灯箱、回顶、卡带播放器）
│   ├── components/           # 18 个 Lt* 模块化组件
│   ├── composables/          # 配置合并、日夜光闸、滚动遥测、终端解码、滚轮计数、游标状态、搜索与灯箱
│   ├── layouts/              # default, home, post, archives, tags, categories, links, page, 404
│   ├── node/                 # 默认 ThemeConfig 与 Node 入口
│   ├── styles/               # vars.css, base.scss, grid-crt.scss, markdown.scss + 本地拉丁字体
│   ├── types/                # TypeScript ThemeConfig 类型定义
│   ├── valaxy.config.ts      # Valaxy 主题默认注册入口
│   └── unocss.config.ts      # UnoCSS 主题原子配置
└── demo/                     # 🚀 内置中文演示预览站点
    ├── pages/                # 全套路由页与 4 篇示范文章
    ├── public/               # favicon.svg、avatar-orbital.svg 与 3 张矢量航天封面
    ├── site.config.ts
    └── valaxy.config.ts
```

---

## 交接与维护文档

- **人类开发者 / 团队接手**：请阅读 [HANDOFF.md](./HANDOFF.md)（包含四支参考视频视觉溯源、评论插件接入、npm 发包与静态部署流程）。
- **AI 编程助手接手**：请先阅读 [AGENTS.md](./AGENTS.md)（包含 Valaxy 1.6.x 主题约定、7 层《孤星》设计系统铁律与发版检查清单）。

---

## 开源协议与字体版权声明

- 本主题源码采用 [MIT License](./LICENSE) 开源。
- 随主题通过 `@fontsource` 本地打包的三款拉丁字体（`Jost`、`Archivo`、`Space Mono`）均采用 **SIL Open Font License 1.1（OFL-1.1）**，免费可商用；中文字体仅通过 CSS 调用访客操作系统预装字体，未分发任何闭源商用字体文件。
