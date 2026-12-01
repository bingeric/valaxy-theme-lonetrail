# 项目交接与维护手册（HANDOFF.md）

本文件面向接手维护本项目的**人类开发者**与**协作团队**（若由 AI 编程助手接手，请让 AI 优先阅读根目录的 [AGENTS.md](./AGENTS.md)）。

---

## 1. 项目背景与视觉溯源

`valaxy-theme-lonetrail` 是一套基于 **Valaxy（Vue 3 + Vite + UnoCSS）** 开发的静态博客主题，视觉系统严格提炼自《明日方舟》四周年活动 **《孤星》（Lone Trail）** 及其设计考据体系：

| 参考来源（Bilibili） | 核心提取内容 | 在本主题中的落地位置 |
| :--- | :--- | :--- |
| `BV1fo4y1g73K`《孤星字体解析——太空时代的字体往事》 | 几何无衬线（ITC Avant Garde）+ 瑞士新无衬线（Helvetica）+ 纯黑通栏双语标本条 + 超大号半透明水印编号 | `theme/styles/vars.css`、`LtHeroBento.vue`、`LtPostCard.vue`、`post.vue` |
| `BV1cz4y1a7Tu`《未来主义铸就【孤星】——孤星视觉设计解读》 | 卡带未来主义、原子朋克、NASA-punk 三位一体；档案纸面与深夜发射场双形态氛围 | 日夜双色变量体系、`LtCassettePlayer.vue`、`LtRouteTransition.vue` |
| `BV1Tsps6kE6z`《被 NASA 废掉的标志，怎么成了游戏里的未来感》 | 7 层 NASA-punk 视觉配方（暖米白底材、1px 细线分缝、斜向警示纹、等宽微标、四色复古条纹、单一朱红强调、克制纸面质感） | `LtMissionStripe.vue`、`LtHazardRule.vue`、`markdown.scss` |
| `BV18K7kzcEQz`《【设计流程拆解】自制孤星界面主题》 | 12 栏不对称 Bento 控制台、深炭灰与暖米白双材质碰撞、圆形轨道头像环、超大朱红数字 + 点阵圆盘 | `LtHeroBento.vue`、`layouts/home.vue` |

---

## 2. 目录结构速览

```text
valaxy-theme-lonetrail/
├── AGENTS.md                 # AI 编程代理架构与维护铁律
├── HANDOFF.md                # 本交接手册（人类开发者 / 团队）
├── README.md                 # 用户向安装与配置文档
├── LICENSE                   # MIT 开源协议
├── pnpm-workspace.yaml       # pnpm v11 workspace 配置（含 allowBuilds）
├── package.json              # 根快捷命令（dev / build / preview）
├── .github/workflows/ci.yml  # GitHub Actions 自动 SSG 构建校验
├── theme/                    # 📦 可独立发布的 Valaxy 主题包 (valaxy-theme-lonetrail)
│   ├── App.vue               # 跨页常驻层（星轨背景、升空转场、护眼胶片、搜索、灯箱、回顶、卡带播放器）
│   ├── components/           # 18 个 Lt* 模块化组件
│   ├── composables/          # 配置合并、日夜/光闸切换、滚动遥测、终端解码、滚轮计数、游标状态、搜索与灯箱
│   ├── layouts/              # 9 套页面布局（home/post/archives/tags/categories/links/page/default/404）
│   ├── node/                 # 默认 ThemeConfig 配置与 Node 入口
│   ├── styles/               # vars.css, base.scss, grid-crt.scss, markdown.scss + @fontsource 字体
│   ├── types/                # TypeScript ThemeConfig 接口定义
│   ├── valaxy.config.ts      # Valaxy 主题默认注册文件
│   └── unocss.config.ts      # UnoCSS 主题预设
└── demo/                     # 🚀 中文演示预览站（通过 workspace:* 实时消费 theme/）
    ├── pages/                # 首页、归档、标签、分区、通联录、关于及 4 篇示范文章
    ├── public/               # 专属矢量头像 avatar-orbital.svg 与 3 张矢量封面 covers/*.svg
    ├── site.config.ts        # 站点元数据（标题、作者、头像、社交链接）
    └── valaxy.config.ts      # 主题全量配置示例
```

---

## 3. 日常开发与调试流程

### 环境要求
- **Node.js**: `>= 22.12.0`（已在 Node `v24.19.0` 验证）
- **pnpm**: `>= 10`（已在 pnpm `v11.21.0` 验证）

### 常用命令
```bash
# 安装全部依赖
pnpm install

# 启动本地演示站（热更新开发 theme/）
pnpm dev

# 构建静态站点（SPA）
pnpm build

# 静态预渲染验证（SSG，发版或合并 PR 前必跑）
pnpm --dir demo exec valaxy build --ssg
```

---

## 4. 常见定制与扩展指南

### 4.1 修改个人站点信息与头像
编辑 `demo/site.config.ts`（或消费博客的 `site.config.ts`）：
- `title` / `subtitle` / `description`
- `author.name` / `author.avatar`（建议放在 `public/` 下，如 `/avatar-orbital.svg`） / `author.intro`
- `social` 社交链接列表

### 4.2 调节主题视觉与升空转场速率
编辑 `valaxy.config.ts` 中的 `themeConfig`：
- `defaultColorMode`: `'light'`（档案日间）或 `'dark'`（深夜发射场）
- `transition`:
  - `enabled`: `true | false`（总开关）
  - `bootOnFirstLoad`: `true | false`（首次打开是否播放启动升空帷幕）
  - `speed`: `'fast' | 'normal' | 'cinematic'`（三档速率）
- `citation`: 控制文末档案版权卡开关及协议文案
- `audio.tracks`: 填入外链 `url` 即可播放真实 MP3/OGG 歌单；留空则使用内置零依赖 Web Audio 柔和太空环境音轨
- `footer.launchDate`: 填入建站 ISO 日期（如 `'2026-11-30'`），自动展示 `UPTIME // DAY XXX`
- `footer.rssUrl`: 默认 `'/feed.xml'`，留空 `''` 可隐藏 RSS 入口

### 4.3 接入评论插件（Waline / Twikoo 等）
主题已在文章页与友链页底部内置 `<LtCommentPanel />` 孤星通讯日志外壳：
1. 按 Valaxy 官方文档安装对应插件（如 `valaxy-addon-waline`）；
2. 在 `site.config.ts` 中开启 `comment: { enable: true }`；
3. 如需将插件组件嵌入 `<LtCommentPanel>` 内部，可在 `theme/components/LtCommentPanel.vue` 的默认 `<slot>` 中直接挂载 `<ValaxyAddonWaline />`（或让用户在消费站覆写该组件）。

### 4.4 替换本地商用字体
主题通过 `@fontsource` 本地打包了拉丁字体（`Jost` / `Archivo` / `Space Mono`），离线与国内网络均可秒开。若拥有 `ITC Avant Garde`、`Helvetica Neue` 或子集化思源黑体，只需在用户博客的 `styles/index.css` 覆写：
```css
:root {
  --lt-font-display: 'ITC Avant Garde Gothic', 'Jost', sans-serif;
  --lt-font-sans: 'Helvetica Neue', 'Archivo', 'Source Han Sans SC', sans-serif;
  --lt-font-mono: 'Space Mono', 'JetBrains Mono', monospace;
}
```

---

## 5. 发布与部署指南

### 发布主题到 npm
```bash
cd theme
npm login
npm publish --access public
```
> 发布前请检查 `theme/package.json` 中的 `version`、`author`、`repository` 字段。

### 部署演示站到 GitHub Pages / Vercel / Cloudflare Pages
- **构建命令**：`pnpm install && pnpm --dir demo exec valaxy build --ssg`
- **输出目录**：`demo/dist`
- 若部署到 GitHub Pages 子路径（如 `https://<user>.github.io/valaxy-theme-lonetrail/`），请在 `demo/valaxy.config.ts` 中配置 `base: '/valaxy-theme-lonetrail/'`。

---

## 6. 已知注意事项与后续演进建议

### 已知注意点
- **开发模式左下/底部浮标**：运行 `pnpm dev` 时 Valaxy/Vite 内置 DevTools 会在底部居中/左下角渲染调试徽标，仅在本地 dev 模式出现，生产构建（`valaxy build --ssg`）完全纯净。
- **动态路由配置修改**：新增 `demo/public/` 静态文件或修改 `demo/site.config.ts` 后若未立即生效，重启一次 `pnpm dev` 即可。

### 推荐后续迭代方向（Backlog）
- [ ] 支持在 `valaxy.config.ts` 切换多套转场预设（例如补充 NASA 四色复古胶片片头 / 莱茵矢量星图绘线方案）。
- [ ] 增加独立 `docs/` 主题文档站（基于 `valaxy-theme-press`）。
- [ ] 增加 `@media print` 纸质档案打印样式与英文/中文双语 `locales/` i18n 切换。
- [ ] 接入自动化单元测试（Vitest）覆盖 `composables/index.ts` 与配置合并逻辑。
