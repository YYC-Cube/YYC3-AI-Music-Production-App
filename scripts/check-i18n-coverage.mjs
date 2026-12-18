/**
 * file: check-i18n-coverage.mjs
 * description: i18n 词条覆盖率校验 — 比对中英词条键一致性并检测硬编码残留
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [script],[i18n],[ci],[validation]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 校验 zh-CN 与英文词条键完全一致，并扫描源码中的硬编码界面文案。
 *
 * details:
 * - 逐一比较两个 locale 文件的扁平化键集合，输出缺失项
 * - 扫描 src/ 下的 tsx 文件，标记可能未词条化的中英文字面量
 * - 退出码非 0 表示校验失败，可作为 CI 质量门禁
 *
 * dependencies: node 内置模块 fs / path
 * exports: 无（命令行脚本）
 * notes: 词条键通过文本解析提取，不使用 eval，不引入运行时依赖。
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const LOCALES_DIR = join(ROOT, 'src/i18n/locales');
const SRC_DIR = join(ROOT, 'src');

/**
 * 解析 locale 源文件中的键路径。
 * 通过行级文本匹配提取「键: '值'」形式的条目，避免执行任意代码。
 * @param {string} filePath locale 文件路径
 * @returns {string[]} 扁平化后的键路径
 */
function extractKeys(filePath) {
  const source = readFileSync(filePath, 'utf8');
  // 归一化：把「键: \n  '值'」这类跨行写法合并为单行，便于统一匹配
  const normalized = source.replace(/:\s*\n\s*'/g, ": '");
  const lines = normalized.split('\n');

  const keys = [];
  let depth = 0;
  const stack = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();

    // 命名空间键：形如 "  common: {"
    const namespace = line.match(/^([A-Za-z_$][\w$]*)\s*:\s*\{\s*$/);
    if (namespace) {
      stack[depth] = namespace[1];
      depth++;
      continue;
    }

    // 叶子键：形如 "    appName: 'YYC³ Music',"
    const leaf = line.match(/^([A-Za-z_$][\w$]*)\s*:\s*(?:'[^']*'|"[^"]*"|`[^`]*`)\s*,?\s*$/);
    if (leaf && depth > 0) {
      const path = stack.slice(0, depth).join('.');
      keys.push(`${path}.${leaf[1]}`);
      continue;
    }

    // 关闭命名空间：形如 "  },"
    if (line === '},' || line === '}') {
      depth = Math.max(0, depth - 1);
    }
  }

  return [...new Set(keys)].sort();
}

/**
 * 递归收集源码目录下的 tsx 文件。
 * @param {string} dir 目录
 * @returns {string[]} 文件路径数组
 */
function collectTsxFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...collectTsxFiles(full));
    } else if (full.endsWith('.tsx')) {
      files.push(full);
    }
  }
  return files;
}

const zhKeys = extractKeys(join(LOCALES_DIR, 'zh-CN.ts'));
const enKeys = extractKeys(join(LOCALES_DIR, 'en-US.ts'));

const enSet = new Set(enKeys);
const zhSet = new Set(zhKeys);
const missingInEn = zhKeys.filter(k => !enSet.has(k));
const missingInZh = enKeys.filter(k => !zhSet.has(k));

console.log('=== i18n 词条覆盖率 ===');
console.log(`中文词条键：${zhKeys.length}`);
console.log(`英文词条键：${enKeys.length}`);

if (missingInEn.length > 0) {
  console.error(`\n[FAIL] 英文缺失 ${missingInEn.length} 个键：`);
  missingInEn.forEach(k => console.error(`  - ${k}`));
}
if (missingInZh.length > 0) {
  console.error(`\n[FAIL] 中文缺失 ${missingInZh.length} 个键：`);
  missingInZh.forEach(k => console.error(`  - ${k}`));
}

if (missingInEn.length === 0 && missingInZh.length === 0) {
  console.log('词条键一致：OK');
}

// 反向校验：源码中静态引用的 t() 键必须在词条表中存在
const usedKeys = new Set();
for (const file of collectTsxFiles(SRC_DIR)) {
  const source = readFileSync(file, 'utf8');
  for (const m of source.matchAll(/\bt\(\s*'([a-zA-Z]+\.[a-zA-Z0-9]+)'/g)) {
    usedKeys.add(m[1]);
  }
}

const danglingKeys = [...usedKeys].filter(k => !zhSet.has(k));
if (danglingKeys.length > 0) {
  console.error(`\n[FAIL] 源码引用了 ${danglingKeys.length} 个不存在的词条键：`);
  danglingKeys.forEach(k => console.error(`  - ${k}`));
} else {
  console.log(`源码引用键校验：OK（${usedKeys.size} 个静态引用键全部存在）`);
}

// 硬编码文案粗检：JSX 文本节点中直接出现的中文
const HARDCODED_PATTERN = />([\u4e00-\u9fa5][^<>{}]{1,40})</g;
const findings = [];

for (const file of collectTsxFiles(SRC_DIR)) {
  const source = readFileSync(file, 'utf8');
  const lines = source.split('\n');
  lines.forEach((line, index) => {
    if (line.includes('className=') || line.trim().startsWith('//')) return;
    for (const m of line.matchAll(HARDCODED_PATTERN)) {
      const text = m[1].trim();
      if (text.length >= 2) {
        findings.push({ file: relative(ROOT, file), line: index + 1, text });
      }
    }
  });
}

if (findings.length > 0) {
  console.log(`\n[提示] 检测到 ${findings.length} 处疑似硬编码中文文案：`);
  findings.forEach(f => console.log(`  ${f.file}:${f.line}  ${f.text}`));
  console.log('提示：请确认这些文案是否应纳入 i18n 词条。');
}

const failed =
  missingInEn.length > 0 || missingInZh.length > 0 || danglingKeys.length > 0;
console.log(`\n=== 校验结果：${failed ? 'FAIL' : 'PASS'} ===`);
process.exit(failed ? 1 : 0);
