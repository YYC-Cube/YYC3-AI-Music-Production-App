/**
 * file: eslint.config.js
 * description: ESLint 扁平配置 — 代码规范、React Hooks 与 YYC³ 标头检查
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [config],[lint],[quality]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: ESLint 9 扁平配置，落地团队标规的代码标头校验与 React 规范检查。
 *
 * details:
 * - header/header 规则按《开发标准》§2.4 的 JSDoc 元数据式标头模板校验
 * - 业务源码（src/）强制标头，脚本与配置文件豁免
 * - react-hooks/exhaustive-deps 设为 error，防止 Hook 依赖缺失
 *
 * dependencies: eslint, @eslint/js, typescript-eslint, eslint-plugin-react-hooks, eslint-plugin-header, globals
 * exports: 无（ESLint 配置入口）
 * notes: 标头模板中 tags 使用 [a],[b],[c] 连写形式，与文档 YAML front matter 不可混用。
 */

import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import yyc3Header from './eslint-plugin-yyc3-header.js';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'src/app/components/ui/**',
      'coverage/**',
      '.figma/**',
    ],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      'yyc3-header': yyc3Header,
    },
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,

      // 标头校验：业务源码必须携带 YYC³ 标准标头（8 个必填字段）
      'yyc3-header/header': 'error',

      // 未使用变量
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],

      // 禁止残留调试语句（info 供监控/诊断日志使用）
      'no-console': ['warn', { allow: ['info', 'warn', 'error'] }],
      'no-debugger': 'error',

      // 禁止显式 any
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },

  // 配置文件与脚本豁免标头与 any 规则
  {
    files: [
      'scripts/**/*.{js,mjs}',
      '*.config.{js,ts,mjs}',
      'vite.figma.config.ts',
      'eslint-plugin-yyc3-header.js',
    ],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    rules: {
      'yyc3-header/header': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      'no-console': 'off',
    },
  },

  // 测试文件豁免标头
  {
    files: ['**/__tests__/**/*.{ts,tsx}', '**/*.test.{ts,tsx}'],
    rules: {
      'yyc3-header/header': 'off',
    },
  },
);
