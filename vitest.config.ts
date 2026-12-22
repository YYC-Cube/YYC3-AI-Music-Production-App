/**
 * file: vitest.config.ts
 * description: Vitest 单元测试配置 — 环境、覆盖率阈值与路径别名
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [config],[test],[quality]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 配置 Vitest 运行单元测试，限定覆盖率门槛并对齐项目的路径别名。
 *
 * details:
 * - jsdom 环境，模拟浏览器 API（AudioContext、matchMedia 等）
 * - 覆盖率阈值：核心工具与 i18n 逻辑不低于 80%
 * - 排除 shadcn/ui 与类型声明文件，避免无意义统计
 *
 * dependencies: vitest, @vitest/coverage-v8, jsdom
 * exports: default Vitest 配置
 * notes: 与 package.json 的 test / test:coverage 脚本配合使用。
 */

import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', "json-summary"],
      include: ['src/app/utils/**', 'src/i18n/**'],
      exclude: [
        'src/**/__tests__/**',
        'src/**/*.test.*',
        'src/app/components/ui/**',
        'src/**/*.d.ts',
        'src/main.tsx',
        'dist/**',
        'node_modules/**',
        '**/*.config.*',
        '**/yyc3-header.js',
      ],
      thresholds: {
        // 核心逻辑（工具函数、上下文、国际化）必须达到 80% 覆盖率
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
});
