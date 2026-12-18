---
file: YYC3-项目建议-改进建议文档.md
title: YYC³ AI Music Production App — 改进建议文档
description: 按优先级分级的可落地改进建议清单
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: stable
tags: [report, plan, quality]
category: project
language: zh-CN
audience: developers,managers
complexity: intermediate
---

# YYC³ AI Music Production App — 改进建议文档

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

**五高架构**：高可用 | 高性能 | 高安全 | 高扩展 | 高智能
**五标体系**：标准化 | 规范化 | 自动化 | 可视化 | 智能化
**五化转型**：流程化 | 数字化 | 生态化 | 工具化 | 服务化
**五维评估**：时间维 | 空间维 | 属性维 | 事件维 | 关联维

---

## 〇、执行状态（2026-12-19 更新）

本清单的执行进展与行业对标依据已沉淀至 **[行业对标评估总结与生产闭环演进建议](./YYC3-项目评估-行业对标与生产闭环演进建议.md)**，两文互为衔接：

| 原建议项 | 状态 | 备注 |
| ---- | ---- | ---- |
| P0-1 引入 Vitest | ✅ 已完成 | 3 套件 28 用例，CI 强制；并借此暴露 i18n 扁平注册严重缺陷 |
| P0-2 引入 ESLint + 标头检查 | ✅ 已完成 | eslint-plugin-header 不支持 flat config，自研 `eslint-plugin-yyc3-header` 替代 |
| P1-1 主包体积优化 | ✅ 已完成 | 路由懒加载，主 chunk 503.77 → 427.56 kB（gzip −15.7 kB）；manualChunks 待后续 |
| P2 错误边界 | ✅ 已完成 | `ErrorBoundary` 接入 App 根组件 |
| 团队协同-验收文档规范化 | ✅ 已完成 | 18 篇 category 归一 + 17 篇 tags 收敛（本仓库内完成） |
| 团队协同-template_config 重写 | ✅ 已完成 | v3.2.0，去除非法 YAML 键与禁止页脚 |
| P1-2 数据持久化 | 📋 转入 Phase 0-A5 | 方案升级为 IndexedDB + OPFS 混合（见对标研究 §2.3） |
| P1-3 真实音频 | 📋 转入 Phase 0-A1~A6 | 拆解为引擎/播放/波形/录音/留存/导出六项，含验收指标 |
| P1-4 真实 AI 服务 | 📋 转入 Phase 1-B3 | 明确 Provider 可插拔 + 密钥走后端代理 |
| P2 多端适配 / 主题系统 | 📋 转入 Phase 2 | PWA 化优先（解决 Safari 7 天规则） |

**核心认知更新**：对标研究（8 产品 + 社区一手资料）确认——行业 7/8 的 AI 在云端，纯前端项目的护城河在**端侧混音/波形/导出/离线/无障碍**，而非复刻云端生成。P1-3（真实音频）的优先级因此**高于** P1-4（AI 接入）。

---

## 一、优先级定义

| 级别 | 含义 | 建议窗口 |
| ---- | ---- | -------- |
| **P0** | 影响功能正确性、可维护性或安全基线 | 立即 |
| **P1** | 显著影响工程质量与开发效率 | 本迭代内 |
| **P2** | 体验与性能增强 | 后续迭代 |

## 二、P0 — 建议立即处理

### 2.1 引入单元测试框架

**现状**：项目仅依赖静态门禁（类型检查 + i18n 校验 + 构建）与人工走查，无任何自动化测试。

**问题**：核心逻辑（队列导航、格式化、Context 状态迁移）缺少回归保护，后续改动易引入静默缺陷——本次审查发现的倍速、时长恒为 0、排序失效等问题都属于此类。

**建议动作**：

```bash
pnpm add -D vitest @vitest/coverage-v8 @testing-library/react @testing-library/jest-dom jsdom
```

优先补测清单：

| 目标 | 用例要点 |
| ---- | -------- |
| `src/app/utils/format.ts` | `formatDuration` 的 `0` / `59` / `60` / `3599` / `3600` / `3661` 分支；`formatPlays` 的 `0` / `999` / `1000` / `999999` / `1000000` 边界 |
| `PlayerContext` | 空队列下 `nextSong`/`prevSong` 不崩溃；当前曲目不在队列时的回退行为；`addToQueue` 去重；`toggleLike` 双向切换 |
| `check-i18n-coverage.mjs` | 键缺失时退出码为 1；键一致时为 0 |
| `I18nContext` | `t()` 缺失键回退行为；`setLocale` 后 `document.documentElement.lang` 同步 |

**验收标准**：`pnpm test` 全绿，覆盖率不低于 80%。

### 2.2 引入 ESLint 并落地标规标头检查

**现状**：项目仅有 `oxfmt`（仅格式化，无规则检查），标规《开发标准》要求的 `header/header` 规则与 `scripts/check-headers.js` 均未落地。

**建议动作**：引入 ESLint + `eslint-plugin-header`，按《开发标准》§2.4 的模板校验代码标头；将 `header/header` 与 `no-console`、`no-unused-vars`、`react-hooks/exhaustive-deps` 一并纳入 CI。

**验收标准**：`pnpm lint` 零错误进入 CI 门禁。

## 三、P1 — 本迭代内处理

### 3.1 主包体积优化

**现状**：主 JS 产物 512.67 kB（gzip 157.06 kB），触发 Vite 的 500 kB 提示阈值。

**建议动作**：

1. 路由组件改用 `React.lazy` + `Suspense` 动态导入
2. 在 `vite.figma.config.ts` 中配置 `build.rollupOptions.output.manualChunks`，将 `react` / `motion` / `recharts` 拆为独立 vendor 块
3. 评估 `recharts` 是否实际被使用——当前业务代码未引用，可考虑移除该依赖

**预期收益**：首屏 JS 体积预计下降 30%–40%。

### 3.2 数据持久化

**现状**：曲库、收藏、队列均为内存状态，刷新页面即丢失。

**建议动作**：将 `PlayerContext` 的 `mySongs` / `likedSongs` 持久化到 IndexedDB（可复用 `@yyc3/i18n-core` 中同生态的存储约定），或在引入后端时统一走服务端 API。

**注意**：持久化枚举时**保留存储键不变**，只映射显示名——避免后续 i18n 改造破坏已有数据。

### 3.3 真实音频能力接入

**现状**：波形为确定性公式模拟，AI 混音链与导出均为前端模拟。

**建议动作**：

1. 引入 `AudioContext.decodeAudioData` 解码真实 PCM 波形
2. 使用 `OfflineAudioContext` 实现真实渲染导出（当前 `exportMix` 按钮无实际行为）
3. `WaveformVisualizer` 的 `progressRef` 架构已为高频更新做好准备，可直接接入真实采样数据

### 3.4 真实 AI 服务接入

**现状**：`Create.handleGenerate` 与 `ProductionStudio.runAIProcess` 均为定时器模拟。

**建议动作**：定义后端接口契约，将两处的模拟逻辑替换为真实调用。接口设计需遵循《开发标准》的环境变量命名 `VITE_YYC3_{SYSTEM}_{KEY}` 与密钥管理铁律（API 密钥不得进入前端包）。

## 四、P2 — 后续迭代增强

| 项 | 说明 | 预期收益 |
| -- | ---- | -------- |
| 多端适配 | 按《多端适配规范》推进 PWA / H5 / 桌面端 Electron 适配 | 覆盖更多使用场景 |
| 主题系统 | 当前 `theme.css` 定义了 `.dark` 变量但 UI 固定深色，接入 `next-themes` 实现明暗切换 | 提升可访问性与适配性 |
| 无障碍深度审计 | 引入 axe-core 做自动化 a11y 检测 | 系统化保障 WCAG AA |
| 错误边界 | 增加 ErrorBoundary，避免单页异常导致整站白屏 | 提升可用性 |
| 状态管理升级 | 状态规模显著增长时可迁移至 Zustand，保持 Context 对外接口不变 | 降低 Context 重渲染开销 |
| 录音时间本地化 | `createdAt` 已统一为 ISO 时间戳，展示层可用 `Intl.DateTimeFormat` 按当前语种格式化 | 时间显示与界面语言一致 |
| 图表精简 | 确认 `recharts` 是否实际使用，未使用则移除 | 减小依赖面 |

## 五、建议的落地顺序

```mermaid
flowchart TD
    A[P0-1 引入 Vitest<br/>补齐核心逻辑单测] --> B[P0-2 引入 ESLint<br/>落地标头检查]
    B --> C[P1-1 路由懒加载<br/>拆分 vendor chunk]
    C --> D[P1-2 曲库持久化]
    D --> E[P1-3 真实音频解码与导出]
    E --> F[P1-4 接入真实 AI 服务]
    F --> G[P2 多端适配与主题系统]

    style A fill:#dc2626,stroke:#fca5a5,color:#fff
    style B fill:#dc2626,stroke:#fca5a5,color:#fff
    style C fill:#f59e0b,stroke:#fcd34d,color:#000
    style D fill:#f59e0b,stroke:#fcd34d,color:#000
    style E fill:#f59e0b,stroke:#fcd34d,color:#000
    style F fill:#f59e0b,stroke:#fcd34d,color:#000
    style G fill:#8b5cf6,stroke:#c4b5fd,color:#fff
```

## 六、需要团队层面协同的事项

以下事项超出项目级改动范围，建议由团队统一推进：

| 事项 | 说明 |
| ---- | ---- |
| 验收系统文档 `category` 归一 | `docs/YYC3-项目闭环-验收系统/` 下 16 篇使用越界值 `acceptance`，应归入《开发标准》§1.6 的 7 个合法值 |
| 验收系统文档 `tags` 收敛 | 多篇标签数达 6–7 个，超出 §1.7 的 2–4 个上限 |
| `template_config.yaml` 重写 | 该文件使用非法 YAML 键（`@file:`）、被明令禁止的 `<div align="center">` 页脚与禁止的 tags 写法，不应再作为生成器使用 |
| 清理 `docs/**/.DS_Store` | macOS 垃圾文件不应入库 |
| `template_config.yaml` 品牌统一 | 文件内仍使用旧品牌 `YanYuCloudCube`，与 `YYC³` 不一致 |

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-18 | 新建改进建议文档，按 P0/P1/P2 分级给出可落地动作 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
