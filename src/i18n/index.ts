/**
 * file: index.ts
 * description: 国际化引擎装配层 — 基于 @yyc3/i18n-core 的单例与词条注册
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [i18n],[config],[service]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 创建 I18nEngine 单例并注册 zh-CN / en 词条，默认语种为简体中文。
 *
 * details:
 * - 词条以**嵌套对象**注册：I18nEngine.resolveTranslation 按 "." 逐层下钻，
 *   扁平键（"nav.explore"）无法被解析，必须保持嵌套结构
 * - 同时导出扁平视图 LOCALE_MESSAGES 供校验脚本比对键集合
 * - registerLocaleMessages 采用合并语义，避免覆盖已有词条
 *
 * dependencies: @yyc3/i18n-core/browser
 * exports: i18nEngine, DEFAULT_LOCALE, SUPPORTED_APP_LOCALES, LOCALE_MESSAGES, LOCALE_TREES, flatten, unflatten, registerLocaleMessages, isAppLocale
 * notes: 必须从 /browser 子路径导入，主入口含 Node 内置模块会导致 Vite 构建失败。
 */

import { I18nEngine } from '@yyc3/i18n-core/browser';
import type { Locale, TranslationMap } from '@yyc3/i18n-core/browser';
import zhCN from './locales/zh-CN';
import enUS from './locales/en-US';

/** 应用默认语种（当前语种：中文） */
export const DEFAULT_LOCALE = 'zh-CN' as const;

/** 应用支持的语种列表 — 与 @yyc3/i18n-core 的 Locale 联合类型对齐 */
export const SUPPORTED_APP_LOCALES = ['zh-CN', 'en'] as const;

export type AppLocale = (typeof SUPPORTED_APP_LOCALES)[number];

/** 词条对象的嵌套结构类型 */
export type MessageTree = { [key: string]: string | MessageTree };

/**
 * 将嵌套词条对象扁平化为 "命名空间.键" 形式的扁平映射。
 * 仅用于键集合比对与缺失键定位，**不可用于向引擎注册**。
 * @param source 嵌套词条对象
 * @param prefix 当前路径前缀
 * @returns 扁平键值映射
 */
export function flatten(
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

/**
 * 将扁平键值映射还原为嵌套结构。
 * 用于把扁平词条合并进已有的嵌套词条表。
 * @param flat 扁平键值映射
 * @returns 嵌套词条对象
 */
export function unflatten(flat: Record<string, string>): MessageTree {
  const result: MessageTree = {};

  for (const [path, value] of Object.entries(flat)) {
    const segments = path.split('.');
    let cursor = result;

    for (let i = 0; i < segments.length - 1; i++) {
      const segment = segments[i];
      if (typeof cursor[segment] !== 'object' || cursor[segment] === null) {
        cursor[segment] = {};
      }
      cursor = cursor[segment] as MessageTree;
    }

    cursor[segments[segments.length - 1]] = value;
  }

  return result;
}

/** 各语种的嵌套词条表（注册给引擎） */
export const LOCALE_TREES: Record<AppLocale, MessageTree> = {
  'zh-CN': zhCN as unknown as MessageTree,
  en: enUS as unknown as MessageTree,
};

/** 各语种的扁平词条映射（供校验脚本比对键集合） */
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
    engine.registerTranslation(locale as Locale, LOCALE_TREES[locale] as TranslationMap);
  }

  return engine;
}

/** 全局 i18n 引擎实例 */
export const i18nEngine = createI18nEngine();

/**
 * 注册或覆盖某个语种的词条（用于 OTA 热更新或运行时补充）。
 *
 * 注意：`I18nEngine.registerTranslation` 的语义是**整体替换**该语种的词条表，
 * 直接调用会导致已有词条全部丢失。此处先取出既有词条再合并，保证增量追加安全。
 */
export function registerLocaleMessages(
  locale: AppLocale,
  messages: Record<string, unknown>,
): void {
  const existing = i18nEngine.getTranslations(locale as Locale) as MessageTree | undefined;
  const merged = unflatten({
    ...flatten((existing ?? {}) as Record<string, unknown>),
    ...flatten(messages),
  });

  i18nEngine.registerTranslation(locale as Locale, merged as TranslationMap);
}

/** 判断字符串是否为应用支持的语种 */
export function isAppLocale(value: string): value is AppLocale {
  return (SUPPORTED_APP_LOCALES as readonly string[]).includes(value);
}
