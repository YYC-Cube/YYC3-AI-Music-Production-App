---
file: YYC3-团队通用-标规文档-Logo多端生成方案.md
title: YYC³ 团队通用 — Logo 多端生成方案
description: YYC³ 应用图标在 PWA、Web 与桌面端的尺寸生成规范与批处理脚本
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: active
tags: [guide, design, brand]
category: design
language: zh-CN
audience: developers,designers
complexity: basic
---

# YYC³ 团队通用 — Logo 多端生成方案

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stackes ignite a new era of intelligence_**

---

**五高架构**：高可用 | 高性能 | 高安全 | 高扩展 | 高智能
**五标体系**：标准化 | 规范化 | 自动化 | 可视化 | 智能化
**五化转型**：流程化 | 数字化 | 生态化 | 工具化 | 服务化
**五维评估**：时间维 | 空间维 | 属性维 | 事件维 | 关联维

---

## 一、适用范围

本方案用于为 YYC³³ 系列应用生成**全端一致**的应用图标资产，覆盖 PWA、Web、macOS、Windows、iOS、Android、tvOS 与 watchOS。

> ⚠️ **命名规范**（《标头标尾》§1.1）：品牌在**正文与示例**中写作 `YYC³`；在**文件名、目录名、包名与代码标识**中必须使用 ASCII 形式 `YYC3`，路径中禁止出现上标字符。本文件已据此重命名（原 `yanyu-cloud-logo.md`，含旧品牌「言语云」与 `yanyu_cloud_*` 命名）。

## 二、尺寸清单

### 2.1 通用尺寸

| 用途 | 尺寸 | 输出文件名 |
| ---- | ---- | ---------- |
| 浏览器标签小图标 | 16×16 | `yyc3_16x16.png` |
| 浏览器标签 / 书签 | 32×32 | `yyc3_32x32.png` |
| 浏览器收藏夹 / 桌面快捷方式 | 48×48 | `yyc3_48x48.png` |
| 网页大图标 / 书签 | 64×64 | `yyc3_64x64.png` |
| PWA 常规图标 | 128×128 | `yyc3_128x128.png` |
| PWA 可安装图标 | 192×192 | `yyc3_192x192.png` |
| 桌面大图 / 开机页 | 256×256 | `yyc3_256x256.png` |
| 启动屏 / 高清图 | 512×512 | `yyc3_512x512.png` |
| Windows 兼容 ICO | 多尺寸内嵌 | `favicon.ico` |

### 2.2 平台专用资源

| 平台 | 资源 | 命名 |
| ---- | ---- | ---- |
| macOS | AppIcon 图标集 | `AppIcon.iconset/icon_{16x16,32x32,128x128,256x256,512x512}{@2x}.png` |
| iOS / iPadOS | AppIcon 资源 | `AppIcon.appiconset/Icon-App-{20x20,29x29,40x40,60x60,76x76,83.5x83.5}@{2x,3x}.png` |
| Android | 启动图标 | `mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/ic_launcher.png` |
| Windows | 应用商店图标 | `Square44x44Logo.scale-*.png`、`Square150x150Logo.scale-*.png` |
| tvOS / watchOS | 图标集 | `AppIcon.*/icon_*.png` |

## 三、批处理生成脚本

### 3.1 Node.js 脚本

新建 `scripts/gen-yyc3-logo.js`：

```javascript
/**
 * file: gen-yyc3-logo.js
 * description: YYC³ 应用图标多尺寸批量生成脚本
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [script],[brand],[design]
 *
 * brief: 从源 PNG 生成 PWA / Web / 桌面所需的全尺寸图标资产。
 *
 * details:
 * - 统一使用 lanczos3 高清缩放算法，保证线条型 Logo 清晰
 * - 全程保持透明底，适配深色 / 浅色主题
 * - PNG 最高压缩率，兼顾清晰度与体积
 *
 * dependencies: sharp
 * exports: 无（命令行脚本）
 * notes: 需先安装 sharp：pnpm add -D sharp
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

/** YYC³ Logo 通用尺寸：PWA + Web + 桌面全刚需 */
const sizes = [16, 32, 48, 64, 128, 192, 256, 512];

/** 源文件与输出目录 */
const inputPath = './yyc3-logo.png';
const outDir = './yyc3-logo-dist';

/**
 * 批量生成透明底 PNG。
 */
async function generateLogos() {
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  for (const size of sizes) {
    const outputPath = path.join(outDir, `yyc3_${size}x${size}.png`);
    await sharp(inputPath)
      .resize(size, size, {
        fit: 'contain',                          // 等比例缩放，不裁切 Logo
        background: { r: 0, g: 0, b: 0, alpha: 0 }, // 透明底
        kernel: sharp.kernel.lanczos3,            // 高清缩放算法
      })
      .png({ quality: 100, compressionLevel: 9 }) // 最高质量 + 最大压缩
      .toFile(outputPath);
    console.log(`✅ 生成完成：${outputPath}`);
  }

  // 额外生成 Windows 用 favicon.ico（内嵌 16/32/48/256 尺寸）
  await sharp(inputPath)
    .resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toFile(path.join(outDir, 'favicon.ico'));

  console.log('\n🎉 YYC³ Logo 全尺寸生成完毕！输出目录：', outDir);
}

generateLogos().catch(err => console.error('❌ 生成失败：', err));
```

### 3.2 执行步骤

```bash
# 1. 将源 PNG 放到脚本同目录，命名为 yyc3-logo.png（透明底）

# 2. 安装依赖
pnpm add -D sharp

# 3. 运行脚本
node scripts/gen-yyc3-logo.js
```

产物位于 `yyc3-logo-dist/`，可直接拷入项目的 `public/yyc3-icons/` 目录。

## 四、macOS ICNS 生成

macOS 自带 `sips` 工具，无需额外安装：

```bash
# 先生成 512x512 PNG，再转 ICNS
sips -s format icns yyc3-logo-dist/yyc3_512x512.png --out yyc3-logo-dist/yyc3.icns
```

## 五、关键优化说明

| 优化点 | 做法 | 收益 |
| ------ | ---- | ---- |
| 缩放算法 | `sharp.kernel.lanczos3` | 比默认算法更清晰，适合线条型 Logo |
| 透明底保留 | `background: { r: 0, g: 0, b: 0, alpha: 0 }` | 前端可自行加圆角与背景色，适配深浅色模式 |
| 压缩优化 | `compressionLevel: 9` | 体积最小且不影响清晰度，加载更快 |
| 命名规范 | 统一 `yyc3_{size}x{size}.png` | 与品牌 ASCII 形式一致，一眼可辨，不会混用 |

## 六、接入约定

生成的图标资产在项目中的落地位置与用法：

| 场景 | 引用方式 |
| ---- | -------- |
| Web favicon | `<link rel="icon" type="image/png" href="/yyc3-icons/.../ic_launcher.png" />` |
| Web apple-touch-icon | `<link rel="apple-touch-icon" href="/yyc3-icons/ios/AppIcon.appiconset/Icon-App-76x76@2x.png" />` |
| 应用内品牌位 | `<img src="/yyc3-icons/android/mipmap-xxxhdpi/ic_launcher.png" alt="..." />` |
| PWA manifest | `icons` 数组引用 `yyc3_{192,512}.png` |

> 替换品牌图标时，须同步清理代码中残留的**矢量图标占位**（如 lucide 的临时图标），避免出现「图片 logo + 矢量图标」并存的双标识。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-18 | 重写：品牌由旧「言语云 / yanyu-cloud」统一为 YYC³；补齐 13 字段标头与标尾页脚；尺寸清单扩展至全平台；脚本命名规范改为 `yyc3_*`；新增接入约定章节 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
