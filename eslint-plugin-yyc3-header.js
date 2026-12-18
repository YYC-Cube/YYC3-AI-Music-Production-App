/**
 * file: eslint-plugin-yyc3-header.js
 * description: YYC³ 标头检查 ESLint 规则 — 校验源码文件携带团队标准标头
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [script],[lint],[quality]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 提供 `header/header` 规则的 flat config 实现，校验 YYC³ 标准代码标头。
 *
 * details:
 * - 必填字段：file、description、author、version、created、updated、status、tags
 * - 标头须位于文件首部，缺失或字段不全时报错并给出具体位置
 * - 字段顺序不做强制校验，但缺失字段会逐项列出
 *
 * dependencies: 无
 * exports: 插件对象（rules.header.header）
 * notes: 采用自研实现而非 eslint-plugin-header，因后者仅支持 eslintrc 旧配置。
 */

/** 必填字段列表（《开发标准》§2.2） */
const REQUIRED_FIELDS = [
  'file',
  'description',
  'author',
  'version',
  'created',
  'updated',
  'status',
  'tags',
];

/**
 * 解析文件首部的 JSDoc 注释块。
 * @param {string} source 文件源码
 * @returns {{ block: string, fields: Record<string, string>, missing: string[] } | null}
 */
function parseHeader(source) {
  const match = source.match(/^\/\*\*([\s\S]*?)\*\//);
  if (!match) return null;

  const block = match[1];
  const fields = {};
  const missing = [];

  for (const field of REQUIRED_FIELDS) {
    // 匹配 " * field: value" 形式
    const fieldMatch = block.match(new RegExp(`^\\s*\\*\\s*${field}:\\s*(.+)$`, 'm'));
    if (fieldMatch) {
      fields[field] = fieldMatch[1].trim();
    } else {
      missing.push(field);
    }
  }

  return { block, fields, missing };
}

/** ESLint 规则实现 */
const rule = {
  meta: {
    type: 'layout',
    docs: {
      description: '校验文件携带 YYC³ 标准代码标头（8 个必填字段）',
      recommended: true,
    },
    schema: [],
    messages: {
      missingHeader: '文件缺少 YYC³ 标准标头（/ ** ... * / 注释块），且必须位于文件首部。',
      missingFields: 'YYC³ 标头缺少必填字段：{{fields}}。',
      invalidHeader: 'YYC³ 标头格式不合法：{{detail}}',
    },
  },

  /**
   * @param {object} context ESLint 规则上下文
   * @returns {object} RuleListener
   */
  create(context) {
    const sourceCode = context.sourceCode ?? context.getSourceCode();
    const text = sourceCode.text;
    const filename = context.filename ?? context.getFilename();

    // 仅检查源码文件，跳过声明文件
    if (filename.endsWith('.d.ts')) return {};

    const header = parseHeader(text);

    if (!header) {
      context.report({
        loc: { line: 1, column: 0 },
        messageId: 'missingHeader',
      });
      return {};
    }

    if (header.missing.length > 0) {
      context.report({
        loc: { line: 1, column: 0 },
        messageId: 'missingFields',
        data: { fields: header.missing.join(', ') },
      });
    }

    // tags 必须为 [a],[b],[c] 连写形式（与文档 front matter 的空格分隔形式不可混用）
    // 允许 1–4 个标签，与标规《开发标准》§2.3 的标签数量区间一致
    const tagsPattern = /^\[[^\]]+\](,\[[^\]]+\]){0,3}$/;

    if (header.fields.tags && !tagsPattern.test(header.fields.tags)) {
      context.report({
        loc: { line: 1, column: 0 },
        messageId: 'invalidHeader',
        data: {
          detail: 'tags 必须使用 [类型],[功能],[模块] 连写形式（1–4 个），如 [component],[react],[i18n]',
        },
      });
    }

    return {};
  },
};

export default {
  meta: { name: 'eslint-plugin-yyc3-header', version: '1.0.0' },
  rules: {
    header: {
      meta: rule.meta,
      create: rule.create,
    },
  },
};
