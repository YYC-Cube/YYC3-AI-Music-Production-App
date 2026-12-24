<p align="center">
  <img src="./public/yyc3-family.png" alt="YYC³ Family π³ — YanYu Cloud Cube" width="100%" />
</p>

<h1 align="center">YYC³ AI Music Production App</h1>

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i>
</p>

<p align="center">
  <b>一站式 AI 音乐创作、人声录制与混音母带平台</b><br>
  <i>An all-in-one AI music creation, voice recording, mixing and mastering platform</i>
</p>

---

## 徽章体系 / Badges

### 项目状态 / Project Status

[![License: MIT](https://img.shields.io/badge/License-MIT-8b5cf6?style=flat-square&logo=open-source-initiative)](./LICENSE)
[![CI](https://github.com/YYC-Cube/YYC3-AI-Music-Production-App/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/YYC-Cube/YYC3-AI-Music-Production-App/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeCheck-strict-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![i18n](https://img.shields.io/badge/i18n-zh--CN%20%2F%20en-8b5cf6?style=flat-square)](./src/i18n)
[![Version](https://img.shields.io/badge/version-0.1.0-8b5cf6?style=flat-square)](./package.json)
[![License](https://img.shields.io/badge/dependencies-pnpm%20locked-f69220?style=flat-square&logo=pnpm)](./pnpm-lock.yaml)

### 技术栈 / Tech Stack

[![React](https://img.shields.io/badge/React-18.3.1-61dafb?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.4.6-646cff?style=flat-square&logo=vite)](https://vite.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1.12-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Motion](https://img.shields.io/badge/Motion-12.23-f472b6?style=flat-square)](https://motion.dev/)
[![Radix UI](https://img.shields.io/badge/Radix%20UI-1.2.3-cbc4d6?style=flat-square)](https://www.radix-ui.com/)
[![Lucide](https://img.shields.io/badge/Lucide-0.487-f97316?style=flat-square&logo=lucide)](https://lucide.dev/)
[![i18n-core](https://img.shields.io/badge/%40yyc3%2Fi18n--core-3.6.1-8b5cf6?style=flat-square)](https://www.npmjs.com/package/@yyc3/i18n-core)

### 社区治理 / Community

[![Contributors](https://img.shields.io/github/contributors/YYC-Cube/YYC3-AI-Music-Production-App?style=flat-square)](https://github.com/YYC-Cube/YYC3-AI-Music-Production-App/graphs/contributors)
[![Contributing](https://img.shields.io/badge/Contributing-Guide-8b5cf6?style=flat-square)](./CONTRIBUTING.md)
[![Code of Conduct](https://img.shields.io/badge/Code%20of%20Conduct-Contributor%20Covenant-c7d2fe?style=flat-square)](./CODE_OF_CONDUCT.md)
[![Security](https://img.shields.io/badge/Security-Policy-8b5cf6?style=flat-square)](./SECURITY.md)
[![Last Commit](https://img.shields.io/github/last-commit/YYC-Cube/YYC3-AI-Music-Production-App?style=flat-square&logo=git)](https://github.com/YYC-Cube/YYC3-AI-Music-Production-App/commits/main)
[![Stars](https://img.shields.io/github/stars/YYC-Cube/YYC3-AI-Music-Production-App?style=flat-square)](https://github.com/YYC-Cube/YYC3-AI-Music-Production-App/stargazers)
[![Coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)](./vitest.config.ts) <!-- yyc3:coverage-badge -->

---

## 项目简介 / Overview

**YYC³ AI Music Production App**（包名 `yyc3-music`）是一套面向创作者的一站式 AI 音乐生产工作台。它把「灵感描述 → AI 作曲 → 人声录制 → 混音母带 → 作品管理」串成同一条链路，全部能力都在浏览器端完成，无需本地音频工程软件。

YYC³ AI Music Production App is a browser-based AI music production workstation that connects the full journey — prompt to composition, voice capture, mixing and mastering, and finally library management — into a single continuous flow.

<p align="center">
  <img src="./public/yyc3-dong-music.png" alt="YYC³ AI Music Production App — 音乐项目界面" width="100%" />
</p>

### 核心能力 / Core Capabilities

| 模块 | 说明 |
| ---- | ---- |
| **发现 Explore** | 精选推荐、曲风筛选、热门作品网格 |
| **创作 Create** | 提示词驱动的 AI 作曲、歌词创作、风格与曲风参数配置、批量版本生成 |
| **人声工作室 Voice Studio** | 浏览器端录音、音频文件拖拽上传、实时波形可视化、AI 人声增强选项 |
| **制作中心 Production Studio** | 8 种 AI 制作预设、6 轨多轨混音台、EQ 与声像控制、效果链、频谱与混音导出 |
| **我的曲库 My Library** | 全部歌曲 / 我的创作 / 已喜欢三视图、搜索、曲风过滤、四维排序、网格与列表双布局 |
| **热门 Trending** | 排行榜领奖台、周期与地区筛选、播放量分布可视化 |
| **全局播放条 Player** | 常驻播放控制、进度与音量调节、波形展开、收藏快捷操作 |

### 技术特性 / Technical Highlights

- **双语全局覆盖**：基于自研 `@yyc3/i18n-core` 的国际化基础设施，默认简体中文，可在侧边栏即时切换英文，269 组词条键中英严格对齐并由 CI 强制校验
- **无障碍优先**：所有纯图标控件具备 ARIA 语义，进度与音量采用原生 `input[type=range]` 支持键盘操作
- **资源安全**：MediaRecorder、ObjectURL、Audio 实例与全部定时器在组件卸载时释放，避免麦克风常亮与内存泄漏
- **确定性渲染**：波形与频谱可视化使用确定性公式，杜绝渲染期随机抖动

---

## 🌍 设计语言 · Design Language

**双语全局全维度覆盖 / Bilingual global coverage in all dimensions**

- 当前语种 / Current language：**中文 / Chinese**（默认显示 / default display）
- 副语种 / Secondary language：English
- 可安装 YYC³ 自研语言包 / Installable YYC³ self-developed i18n package：

```bash
npm i @yyc3/i18n-core
```

> @yyc3/i18n-core 是 YYC³（YanYuCloudCube）智能应用链中的国际化基础设施层，为整个生态提供多语言、AI翻译、MCP协议集成能力。它不仅是一个独立的 i18n 框架，更是 YYC³ 生态「五高五标五化五维」核心理念在国际化领域的具体落地。
>
> @yyc3/i18n-core is the i18n infrastructure layer of the YYC³ (YanYuCloudCube) intelligent application chain, providing multilingual support, AI translation and MCP protocol integration. It is not only an independent i18n framework, but also a concrete implementation of the YYC³ "Five-High, Five-Standard, Five-Transformation, Five-Dimension" core philosophy in the internationalization domain.

## 快速开始 / Quick Start

### 环境要求 / Requirements

| 工具 | 版本 |
| ---- | ---- |
| Node.js | ≥ 22.0.0 |
| pnpm | ≥ 10.34.3 |

> 本项目统一使用 **pnpm**，请勿使用 npm 或 yarn 安装依赖。

### 安装与运行 / Install and Run

```bash
# 克隆仓库
git clone git@github.com:YYC-Cube/YYC3-AI-Music-Production-App.git
cd YYC3-AI-Music-Production-App

# 安装依赖
pnpm install

# 启动开发服务器（默认 http://localhost:8443）
pnpm dev
```

### 质量门禁 / Quality Gates

```bash
pnpm run verify          # i18n → typecheck → lint → test → build 一次串联
pnpm run check:i18n      # i18n 词条键中英一致性校验
pnpm run typecheck       # TypeScript strict 类型检查
pnpm run lint            # ESLint + YYC³ 标头规范检查
pnpm run test            # 单元测试（Vitest）
pnpm run build           # 生产构建（首屏体积预算 200KB gzip 硬上限）
```

五项门禁与 CI 使用完全相同的命令，本地通过即可确保流水线通过。提交时 `.githooks` 钩子自动拦截不合规提交；`v*.*.*` tag 触发 [Release](./.github/workflows/release.yml) 工作流部署到 GitHub Pages。

---

## 项目结构 / Project Structure

```text
YYC3-AI-Music-Production-App/
├── public/
│   ├── yyc3-family.png              # 生态顶图
│   ├── yyc3-dong-music.png          # 音乐项目界面图
│   └── yyc3-icons/                 # 全端应用图标（iOS / Android / macOS / Windows / watchOS / tvOS）
├── src/
│   ├── main.tsx                     # 浏览器入口
│   ├── i18n/
│   │   ├── index.ts                 # i18n 引擎装配（I18nEngine 单例）
│   │   └── locales/
│   │       ├── zh-CN.ts             # 简体中文词条（默认语种）
│   │       └── en-US.ts             # 英文词条
│   ├── app/
│   │   ├── App.tsx                  # 根组件（I18nProvider + PlayerProvider）
│   │   ├── routes.tsx               # 路由表（含 404 兜底）
│   │   ├── context/
│   │   │   ├── I18nContext.tsx      # 国际化上下文与 useI18n
│   │   │   └── PlayerContext.tsx    # 全局播放器状态
│   │   ├── components/
│   │   │   ├── Layout.tsx           # 布局骨架
│   │   │   ├── Sidebar.tsx          # 侧边导航与语种切换
│   │   │   ├── AudioPlayer.tsx      # 底部播放条
│   │   │   ├── SongCard.tsx         # 歌曲卡片
│   │   │   ├── WaveformVisualizer.tsx # Canvas 波形可视化
│   │   │   └── ui/                  # shadcn/ui 基础组件
│   │   ├── pages/                   # 七个页面
│   │   └── utils/format.ts          # 时长与播放量格式化
│   └── styles/                      # 全局样式与主题变量
├── scripts/
│   └── check-i18n-coverage.mjs      # i18n 覆盖率校验脚本
├── .github/
│   ├── workflows/ci.yml             # CI 工作流
│   └── dependabot.yml               # 依赖更新策略
├── docs/                            # 团队标规与项目文档
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
└── LICENSE
```

---

## 架构可视化 / Architecture

### 分层架构 / Layered Architecture

```mermaid
graph TB
    subgraph Entry["入口层 Entry"]
        Main["main.tsx<br/>React 挂载"]
    end

    subgraph Context["上下文层 Context"]
        I18n["I18nProvider<br/>@yyc3/i18n-core"]
        Player["PlayerProvider<br/>播放状态与队列"]
    end

    subgraph Routing["路由层 Routing"]
        Router["routes.tsx<br/>createBrowserRouter"]
        Layout["Layout<br/>侧栏 + 内容 + 播放条"]
    end

    subgraph Pages["页面层 Pages"]
        Home["Home 发现"]
        Create["Create 创作"]
        Voice["VoiceStudio 人声"]
        Prod["ProductionStudio 制作"]
        Lib["Library 曲库"]
        Trend["Trending 热门"]
        NF["NotFound 404"]
    end

    subgraph Components["组件层 Components"]
        Sidebar["Sidebar"]
        AudioPlayer["AudioPlayer"]
        SongCard["SongCard"]
        Wave["WaveformVisualizer"]
    end

    subgraph Infra["基础设施 Infrastructure"]
        Engine["I18nEngine<br/>词条注册与插值"]
        Util["utils/format<br/>时长与播放量"]
        CSS["styles/*.css<br/>主题与动画"]
    end

    Main --> I18n --> Player --> Router --> Layout
    Layout --> Pages
    Pages --> Components
    Components --> Context
    I18n --> Engine
    Pages --> Util
    Components --> CSS

    style Engine fill:#7c3aed,stroke:#a78bfa,color:#fff
    style I18n fill:#8b5cf6,stroke:#c4b5fd,color:#fff
    style Player fill:#6d28d9,stroke:#a78bfa,color:#fff
    style Context fill:#1a1a2e,stroke:#8b5cf6,color:#e5e7eb
    style Entry fill:#1a1a2e,stroke:#8b5cf6,color:#e5e7eb
    style Routing fill:#1a1a2e,stroke:#8b5cf6,color:#e5e7eb
    style Pages fill:#111120,stroke:#6d28d9,color:#e5e7eb
    style Components fill:#111120,stroke:#6d28d9,color:#e5e7eb
    style Infra fill:#111120,stroke:#4c1d95,color:#e5e7eb
```

### 模块依赖 / Module Dependencies

```mermaid
graph LR
    subgraph Pkg["@yyc3/i18n-core 3.6.1"]
        Engine["I18nEngine"]
        Locale["Locale / TranslationMap"]
    end

    subgraph App["应用内部"]
        I18nIdx["i18n/index.ts"]
        I18nCtx["I18nContext.tsx"]
        PLayer["PlayerContext.tsx"]
        Pages2["pages/*"]
        Comps["components/*"]
        Fmt["utils/format.ts"]
    end

    Engine --> I18nIdx
    Locale --> I18nIdx
    I18nIdx --> I18nCtx
    I18nCtx --> Pages2
    I18nCtx --> Comps
    PLayer --> Pages2
    PLayer --> Comps
    Fmt --> Pages2
    Fmt --> Comps

    style Engine fill:#7c3aed,stroke:#a78bfa,color:#fff
    style Locale fill:#7c3aed,stroke:#a78bfa,color:#fff
    style Pkg fill:#1a1a2e,stroke:#8b5cf6,color:#e5e7eb
    style App fill:#111120,stroke:#6d28d9,color:#e5e7eb
    style I18nIdx fill:#8b5cf6,stroke:#c4b5fd,color:#fff
    style I18nCtx fill:#8b5cf6,stroke:#c4b5fd,color:#fff
    style PLayer fill:#6d28d9,stroke:#a78bfa,color:#fff
```

### 核心交互流 / Core Interaction Flow

```mermaid
sequenceDiagram
    actor User as 用户 / User
    participant Sidebar as Sidebar
    participant I18n as I18nProvider
    participant Page as 页面 Page
    participant Player as PlayerContext

    User->>Sidebar: 点击「中文 / EN」
    Sidebar->>I18n: setLocale('en')
    I18n->>I18n: i18nEngine.setLocale()
    I18n->>I18n: 同步 document.documentElement.lang
    I18n-->>Page: locale 变更触发重渲染
    Page->>Page: t('namespace.key') 取新文案

    User->>Page: 点击歌曲卡片播放
    Page->>Player: playSong(song)
    Player->>Player: 清理旧定时器 → 设置曲目 → 启动进度计时器
    Player-->>Page: currentSong / isPlaying / currentTime 更新
    Page-->>User: 播放条与卡片状态同步
```

### 国际化工作流 / i18n Workflow

```mermaid
flowchart LR
    A[开发者新增文案] --> B[src/i18n/locales/zh-CN.ts<br/>添加中文词条]
    B --> C[src/i18n/locales/en-US.ts<br/>添加同名英文词条]
    C --> D[组件中调用 t('namespace.key')]
    D --> E[pnpm run check:i18n<br/>校验键集合一致]
    E -->|不一致| F[CI 阻断]
    E -->|一致| G[pnpm run typecheck]
    G --> H[pnpm run build]

    style A fill:#111120,stroke:#6d28d9,color:#e5e7eb
    style E fill:#8b5cf6,stroke:#c4b5fd,color:#fff
    style F fill:#dc2626,stroke:#fca5a5,color:#fff
    style H fill:#059669,stroke:#6ee7b7,color:#fff
```

---

## 文档导航 / Documentation

<!-- yyc3:dev-docs -->
> 📘 开发者文档：[目录索引](./docs/yyc3-music/README.md) · [架构说明](./docs/yyc3-music/yyc3-music-架构说明.md) · [快速开始与构建测试](./docs/yyc3-music/yyc3-music-快速开始-构建测试.md) · [发布运维与 FAQ](./docs/yyc3-music/yyc3-music-发布运维-FAQ.md) · [文档总索引](./docs/README.md)


| 文档 | 说明 | 入口 |
| ---- | ---- | ---- |
| 快速开始 | 环境搭建、目录结构、首屏运行 | [开发指南](./docs/YYC3-团队通用-开发指南/YYC3-开发者-快速入门.md) |
| 架构总纲 | 分层设计、状态管理、扩展方向 | [开发指南](./docs/YYC3-团队通用-开发指南/YYC3-开发者-架构总纲.md) |
| 编码规范 | TypeScript、React、命名、标头、无障碍 | [开发指南](./docs/YYC3-团队通用-开发指南/YYC3-开发者-编码规范.md) |
| 测试策略 | 测试分层、覆盖率与质量门禁 | [开发指南](./docs/YYC3-团队通用-开发指南/YYC3-开发者-测试策略.md) |
| 部署运维 | 构建流程、CI/CD、监控告警 | [开发指南](./docs/YYC3-团队通用-开发指南/YYC3-开发者-部署运维.md) |
| 安全合规 | 数据安全、密钥管理、XSS、依赖安全 | [开发指南](./docs/YYC3-团队通用-开发指南/YYC3-开发者-安全合规.md) |
| 多端适配 | PC Web / PWA / H5 / 跨端 App 适配矩阵 | [开发指南](./docs/YYC3-团队通用-开发指南/YYC3-开发者-多端适配.md) |
| 团队标规 | 命名规范、标头标尾、文档闭环 | [标规文档](./docs/YYC3-团队通用-标规文档/README.md) |
| 贡献指南 | 分支、提交、门禁与 PR 流程 | [CONTRIBUTING](./CONTRIBUTING.md) |
| 安全策略 | 漏洞披露渠道与响应等级 | [SECURITY](./SECURITY.md) |
| 行业对标评估 | 八产品对标、能力矩阵、三阶段演进路线 | [评估文档](./docs/YYC3-项目评估-行业对标与生产闭环演进建议.md) |
| 生产闭环总结 | 提交→运维 11 节点闭环落地与验收 | [闭环报告](./docs/YYC3-项目评估-生产闭环实施总结及评估报告.md) |
| 监控与回滚 | 告警分级、回滚手册、巡检清单 | [运维手册](./docs/05-YYC3-项目部署-文档闭环/002-YYC3-项目部署-监控告警与回滚手册.md) |

---

## 参与贡献 / Contributing

欢迎参与共建。开始前请阅读[贡献指南](./CONTRIBUTING.md)与[行为准则](./CODE_OF_CONDUCT.md)。

```bash
git checkout -b feat/your-feature
# ... 完成改动 ...
pnpm run check:i18n && pnpm run typecheck && pnpm run build
git commit -m "feat(scope): description"
git push -u origin feat/your-feature
```

## 许可证 / License

本项目基于 [MIT 许可证](./LICENSE) 开源。

© 2026 YanYuCloudCube™（YYC³）· [admin@0379.email](mailto:admin@0379.email)

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
