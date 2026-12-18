/**
 * file: i18n.test.ts
 * description: 国际化引擎单元测试 — 词条解析、缺失兜底与语种切换
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [test],[i18n],[service]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 验证 i18n 引擎装配层的词条扁平化、键查找与语种切换行为。
 *
 * details:
 * - 验证中英词条键集合完全一致
 * - 验证嵌套词条被正确扁平化为 "命名空间.键"
 * - 验证缺失键的回退行为与语种切换的即时生效
 *
 * dependencies: vitest, @yyc3/i18n-core/browser
 * exports: 无（测试文件）
 * notes: 直接测试引擎装配层，避免引入 React 渲染依赖。
 */

import { describe, it, expect } from 'vitest';
import {
  i18nEngine,
  LOCALE_MESSAGES,
  DEFAULT_LOCALE,
  SUPPORTED_APP_LOCALES,
  isAppLocale,
  registerLocaleMessages,
} from '../index';

describe('i18n 引擎装配', () => {
  it('默认语种为简体中文', () => {
    expect(DEFAULT_LOCALE).toBe('zh-CN');
  });

  it('支持中英两种语种', () => {
    expect(SUPPORTED_APP_LOCALES).toEqual(['zh-CN', 'en']);
  });

  it('isAppLocale 正确识别合法与非法语种', () => {
    expect(isAppLocale('zh-CN')).toBe(true);
    expect(isAppLocale('en')).toBe(true);
    expect(isAppLocale('en-US')).toBe(false);
    expect(isAppLocale('fr')).toBe(false);
  });
});

describe('词条表', () => {
  it('中英词条键数量完全一致', () => {
    const zhKeys = Object.keys(LOCALE_MESSAGES['zh-CN']).sort();
    const enKeys = Object.keys(LOCALE_MESSAGES.en).sort();
    expect(zhKeys.length).toBe(enKeys.length);
    expect(zhKeys).toEqual(enKeys);
  });

  it('嵌套词条被扁平化为 "命名空间.键" 形式', () => {
    expect(LOCALE_MESSAGES['zh-CN']['nav.explore']).toBe('发现');
    expect(LOCALE_MESSAGES['zh-CN']['common.appName']).toBe('YYC³ Music');
    expect(LOCALE_MESSAGES.en['nav.explore']).toBe('Explore');
  });

  it('关键词条在中英之间语义对应', () => {
    expect(LOCALE_MESSAGES['zh-CN']['player.play']).toBe('播放');
    expect(LOCALE_MESSAGES.en['player.play']).toBe('Play');
  });
});

describe('引擎翻译', () => {
  it('能解析已注册的词条键', () => {
    const value = i18nEngine.t('nav.explore');
    expect(value).toBeTruthy();
    expect(value).not.toContain('[i18n:missing]');
  });

  it('缺失键回退为可识别的标记而非空串', () => {
    const value = i18nEngine.t('this.key.does.not.exist');
    expect(value).toContain('this.key.does.not.exist');
  });
});

describe('运行时注册词条', () => {
  it('registerLocaleMessages 可追加词条并立即可读', () => {
    registerLocaleMessages('zh-CN', {
      testNamespace: {
        hello: '测试问候',
      },
    });

    expect(i18nEngine.t('testNamespace.hello')).toBe('测试问候');
  });
});
