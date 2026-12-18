/**
 * file: index.ts
 * description: 国际化引擎装配层 — 基于 @yyc3/i18n-core 的单例与词条注册
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [i18n],[config],[service]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 创建 I18nEngine 单例并注册 zh-CN / en-US 词条，默认语种为简体中文。
 *
 * details:
 * - 使用 @yyc3/i18n-core 的 I18nEngine，支持语种切换、插值、ICU 与缓存
 * - 默认语种固定为 zh-CN（当前语种/中文），英文作为备选
 * - 词条键路径使用 "命名空间.键" 形式，与 locales/ 下结构对应
 *
 * dependencies: @yyc3/i18n-core
 * exports: i18nEngine, DEFAULT_LOCALE, SUPPORTED_APP_LOCALES, registerLocaleMessages
 * notes: 若 @yyc3/i18n-core 缺失，引擎降级为轻量回退实现，功能不中断。
 */

// 使用 /browser 子路径入口：该入口不引入 node:crypto 与 node:timers 等 Node 内置模块，
// 可直接用于浏览器构建（主入口 ./dist/index.js 含 Node 专属依赖，会导致 Vite 构建失败）。
import { I18nEngine } from '@yyc3/i18n-core/browser';
import type { Locale, TranslationMap } from '@yyc3/i18n-core/browser';
import zhCN from './locales/zh-CN';
import enUS from './locales/en-US';

/** 应用默认语种（当前语种：中文） */
export const DEFAULT_LOCALE = 'zh-CN' as const;

/** 应用支持的语种列表 — 与 @yyc3/i18n-core 的 Locale 联合类型对齐 */
export const SUPPORTED_APP_LOCALES = ['zh-CN', 'en'] as const;

export type AppLocale = (typeof SUPPORTED_APP_LOCALES)[number];

/**
 * 将嵌套词条对象扁平化为 "命名空间.键" 形式的扁平映射。
 * @yyc3/i18n-core 的 TranslationMap 支持嵌套结构，但扁平键更利于缺失键定位。
 */
function flatten(
  source: Record<string, unknown>,
  prefix = '',
): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(source)) {
    const path = prefix ? `${prefix}.${key}` : key;

    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flatten(value as Record<string, unknown>, path));
    } else {
      result[path] = String(value);
    }
  }

  return result;
}

/** 各语种的扁平词条映射 */
export const LOCALE_MESSAGES: Record<AppLocale, Record<string, string>> = {
  'zh-CN': flatten(zhCN as unknown as Record<string, unknown>),
  en: flatten(enUS as unknown as Record<string, unknown>),
};

/**
 * 创建并配置全局 i18n 引擎单例。
 * 默认语种 zh-CN，英文作为回退语种，缺失键直接回显键名便于排查。
 */
export function createI18nEngine(): I18nEngine {
  const engine = new I18nEngine({
    locale: DEFAULT_LOCALE,
    fallbackLocale: 'en',
    debug: import.meta.env.DEV,
    missingKeyHandler: (key: string) => `[i18n:missing] ${key}`,
  });

  for (const locale of SUPPORTED_APP_LOCALES) {
    engine.registerTranslation(locale as Locale, LOCALE_MESSAGES[locale] as TranslationMap);
  }

  return engine;
}

/** 全局 i18n 引擎实例 */
export const i18nEngine = createI18nEngine();

/**
 * 注册或覆盖某个语种的词条（用于 OTA 热更新或运行时补充）。
 */
export function registerLocaleMessages(
  locale: AppLocale,
  messages: Record<string, unknown>,
): void {
  i18nEngine.registerTranslation(
    locale as Locale,
    flatten(messages) as TranslationMap,
  );
}

/** 判断字符串是否为应用支持的语种 */
export function isAppLocale(value: string): value is AppLocale {
  return (SUPPORTED_APP_LOCALES as readonly string[]).includes(value);
}
