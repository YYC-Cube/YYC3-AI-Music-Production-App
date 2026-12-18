# 安全策略 / Security Policy

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 支持版本 / Supported Versions

| 版本 | 支持状态 | 说明 |
| ---- | -------- | ---- |
| `0.1.x` | ✅ 积极支持 | 当前开发分支 `main` |
| `< 0.1` | ❌ 不再支持 | 早期 Figma Make 迁移版本 |

## 报告安全漏洞 / Reporting a Vulnerability

**请勿通过公开的 GitHub Issue 报告安全漏洞。**

请通过以下方式私下向 YYC³ Team 披露：

- 邮件：[admin@0379.email](mailto:admin@0379.email)
- 邮件主题建议：`[SECURITY] YYC3-AI-Music-Production-App — 漏洞简述`

请在邮件中提供：

1. 漏洞类型与影响范围
2. 复现步骤或最小复现代码
3. 受影响的文件、行号或组件
4. 你已知的缓解方案（如有）
5. 你的联系方式（如需跟进）

## 响应流程 / Response Process

| 阶段 | 目标时限 | 说明 |
| ---- | -------- | ---- |
| 确认收到 | 3 个工作日 | 团队确认漏洞存在并已登记 |
| 初步评估 | 7 个工作日 | 给出严重级别与修复计划 |
| 修复发布 | 视严重程度 | 高危漏洞优先处理，修复后发布版本说明 |
| 公开披露 | 修复发布后 | 感谢报告者，并视情况公开致谢 |

## 安全响应等级 / Severity Levels

| 等级 | 定义 | 目标修复时限 |
| ---- | ---- | ------------ |
| Critical | 可导致远程代码执行、任意文件读写或凭据泄露 | 72 小时 |
| High | 可导致认证绕过、敏感数据泄露或权限提升 | 7 天 |
| Medium | 需要额外前置条件的可利用缺陷 | 30 天 |
| Low | 难以利用且影响有限的问题 | 随下次版本修复 |

## 已实施的安全措施 / Security Measures

当前版本已落实以下基线措施：

- **依赖管理**：使用 pnpm 锁定依赖版本；Dependabot 每周自动检查安全更新；`.github/dependabot.yml` 排除无法修复的传递依赖以避免误报阻塞
- **持续集成**：CI 在每次 push 与 PR 上强制执行 i18n 校验、TypeScript 类型检查与生产构建
- **类型安全**：TypeScript `strict` 模式开启，禁止 `as any` 绕过类型检查
- **浏览器 API 最小权限**：麦克风访问仅在用户主动点击录音按钮时申请（`navigator.mediaDevices.getUserMedia`），并在组件卸载时立即释放设备轨道
- **资源清理**：MediaRecorder、ObjectURL、Audio 实例与所有定时器均在组件卸载时清理，避免资源泄漏与麦克风指示灯常亮
- **无障碍**：交互控件具备完整 ARIA 语义，降低因可读性缺陷导致的辅助技术绕过风险
- **供应链透明**：锁定依赖版本并保留完整锁文件，构建产物可复现

## 明确不在安全范围内的内容 / Out of Scope

以下情况不会被视为安全漏洞：

- 未修改 `pnpm-lock.yaml` 而报告的依赖版本告警（请以 `pnpm audit` 实际结果为准）
- 缺少针对特定平台或浏览器的测试报告
- 性能问题或界面卡顿（请提交普通 Issue）
- 纯文本 XSS 在无用户输入回显场景下的理论风险
- 报告前未经授权对第三方系统进行的渗透测试

## 负责任披露 / Responsible Disclosure

我们欢迎安全研究者在社区规范下开展研究。请遵守[行为准则](./CODE_OF_CONDUCT.md)，避免影响其他用户、避免获取超出验证所需的数据、给予我们合理的修复窗口期。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-18 | 新建安全策略，明确披露渠道、响应等级与已实施基线 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
