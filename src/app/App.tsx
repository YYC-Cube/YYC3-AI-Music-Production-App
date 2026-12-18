/**
 * file: App.tsx
 * description: 应用根组件 — 装配国际化与播放器上下文
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [component],[react],[i18n]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 组合 I18nProvider 与 PlayerProvider，承载路由出口。
 *
 * details:
 * - I18nProvider 位于最外层，保证所有路由页面可消费翻译函数
 * - PlayerProvider 提供全局播放状态（当前曲目、队列、收藏）
 *
 * dependencies: react-router, ./context/I18nContext, ./context/PlayerContext
 * exports: default App
 * notes: 上下文顺序调整会影响子组件渲染，需保持 I18n 在外层。
 */

import { RouterProvider } from 'react-router';
import { router } from './routes';
import { PlayerProvider } from './context/PlayerContext';
import { I18nProvider } from './context/I18nContext';

export default function App() {
  return (
    <I18nProvider>
      <PlayerProvider>
        <RouterProvider router={router} />
      </PlayerProvider>
    </I18nProvider>
  );
}
