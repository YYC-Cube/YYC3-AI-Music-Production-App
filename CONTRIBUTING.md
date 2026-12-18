# 贡献指南 / Contributing Guide

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 欢迎参与 / Welcome

感谢你为 **YYC³ AI Music Production App**（`yyc3-music`）贡献代码、文档、翻译或设计建议。本指南说明从本地准备到合并上线的完整流程。

参与本项目即表示你同意遵守[行为准则](./CODE_OF_CONDUCT.md)。

## 开发环境要求 / Prerequisites

| 工具 | 版本要求 | 说明 |
| ---- | -------- | ---- |
| Node.js | ≥ 22.0.0 | 由 `.mise.toml` 锁定为 22 |
| pnpm | ≥ 10.34.3 | **本项目统一使用 pnpm**，请勿使用 npm / yarn 安装依赖 |
| Git | ≥ 2.40 | 分支与提交规范依赖 |
| VS Code / Trae | 任意近期版本 | 推荐安装 Tailwind CSS IntelliSense |

## 快速开始 / Getting Started

```bash
# 1. 克隆仓库
git clone git@github.com:YYC-Cube/YYC3-AI-Music-Production-App.git
cd YYC3-AI-Music-Production-App

# 2. 安装依赖
pnpm install

# 3. 启动开发服务器（默认端口 8443）
pnpm dev

# 4. 提交前自检（必须全部通过）
pnpm run check:i18n    # i18n 词条键中英一致性
pnpm run typecheck     # TypeScript 零错误
pnpm run build         # 生产构建成功
```

## 分支策略 / Branch Strategy

- `main` — 主分支，受保护，仅接受 Pull Request 合并
- `feat/<简短描述>` — 新功能
- `fix/<简短描述>` — 缺陷修复
- `docs/<简短描述>` — 文档变更
- `refactor/<简短描述>` — 重构
- `chore/<简短描述>` — 构建、依赖、工具链

## 提交信息规范 / Commit Convention

采用 Conventional Commits：

```text
<type>(<scope>): <description>
```

| type | 用途 |
| ---- | ---- |
| `feat` | 新功能 |
| `fix` | 缺陷修复 |
| `docs` | 文档变更 |
| `test` | 测试相关 |
| `refactor` | 重构，不改变外部行为 |
| `chore` | 构建、依赖、配置 |
| `perf` | 性能优化 |
| `style` | 代码格式（不影响逻辑） |

示例：

```text
feat(player): 支持键盘调节播放进度
fix(i18n): 修复中文缺失 moods.Nostalgic 词条
docs(readme): 补全 Mermaid 架构图
chore(deps): 升级 vite 至 6.4.6
```

## 代码规范 / Code Standards

### 强制门禁 / Mandatory Gates

合并前必须全部通过，与 CI 使用完全相同的命令：

```bash
pnpm run check:i18n && pnpm run typecheck && pnpm run build
```

### 国际化 / Internationalization

- **所有面向用户的文案必须走 i18n 词条**，禁止在组件中硬编码
- 新增文案时同步修改 `src/i18n/locales/zh-CN.ts` 与 `src/i18n/locales/en-US.ts`
- 词条键命名遵循「命名空间.键」，命名空间按页面划分（`common` / `nav` / `home` / `create` / `voice` / `production` / `library` / `trending` / `player` / `songCard`）
- 提交前运行 `pnpm run check:i18n` 确认键集合完全一致

### 代码标头 / File Header

每个 `.ts` / `.tsx` 文件必须携带 YYC³ 标准标头：

```typescript
/**
 * file: example.tsx
 * description: 一句话概括文件用途
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [component],[react],[i18n]
 */
```

标头 `tags` 使用 `[类型],[功能],[模块]` 连写形式，与文档 YAML front matter 的 `[a, b, c]` 空格分隔形式**不可混用**。

### TypeScript

- `tsconfig.json` 开启 `strict: true`，禁止提交类型检查失败的代码
- 禁止使用 `as any` 绕过类型检查；确需断言时使用具体类型
- 共享类型定义集中在 `src/app/context/PlayerContext.tsx` 等 context 文件中，避免重复定义

### React

- 组件拆分以「单一职责」为准，单文件建议不超过 300 行
- Hook 依赖数组必须完整，禁止用 `eslint-disable` 掩盖问题
- **定时器、MediaRecorder、ObjectURL、Audio 实例必须在组件卸载时清理**
- 渲染期禁止调用 `Math.random()` 或其他不稳定函数，避免视觉抖动
- 图标一律使用 `lucide-react`，**禁止使用 emoji 作为 UI 图标**

### 无障碍 / Accessibility

- 纯图标按钮必须提供 `aria-label`
- 可交互元素必须支持键盘操作；能用原生控件（如 `input[type=range]`）时优先使用
- 表单控件必须与 `<label>` 通过 `htmlFor` / `id` 关联
- 图片必须有 `alt`；装饰性图片使用 `alt=""`
- 折叠面板补 `aria-expanded` / `aria-controls`，开关补 `role="switch"` / `aria-checked`

## Pull Request 流程 / Pull Request Workflow

1. 从 `main` 切出符合命名规范的分支
2. 完成改动并自跑三项门禁
3. 推送分支：`git push -u origin <branch>`
4. 创建 PR，描述中说明：**变更目的、影响范围、验证方式**
5. 等待 CI 通过与维护者评审
6. 合并方式由维护者选择（squash / merge）

### PR 标题格式

```text
<type>(<scope>): <description>
```

### PR 描述模板

```markdown
## 变更说明
<!-- 本 PR 做了什么，为什么做 -->

## 影响范围
<!-- 影响了哪些页面、组件或模块 -->

## 验证方式
- [ ] pnpm run check:i18n
- [ ] pnpm run typecheck
- [ ] pnpm run build
- [ ] 手动验证：<!-- 描述验证步骤与预期结果 -->

## 关联 Issue
<!-- Closes #123 -->
```

## 文档贡献 / Documentation

文档遵循团队标规 `docs/YYC3-团队通用-标规文档/`，核心要求：

- 每篇文档必须包含 13 字段 YAML front matter，`file` 与磁盘文件名一致，`title` 与正文 H1 一致
- `tags` 为合法 YAML 序列，2–4 个标签
- `category` 仅取 `general` / `technical` / `api` / `project` / `design` / `guide` / `policy`
- H1 之后为五条品牌标语引用块，文末为变更历史表与居中页脚
- 正文品牌统一写作 `YYC³`，路径与代码标识使用 ASCII `YYC3`

## 报告问题 / Reporting Issues

提交 Issue 前请先搜索是否已有同类问题。新的缺陷报告请包含：

- 复现步骤
- 实际结果与预期结果
- 浏览器与操作系统版本
- 截图或控制台报错（如有）

**安全漏洞请勿通过公开 Issue 报告**，请按 [安全策略](./SECURITY.md) 流程私下披露。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-18 | 新建贡献指南，覆盖环境、分支、提交、门禁与文档规范 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
