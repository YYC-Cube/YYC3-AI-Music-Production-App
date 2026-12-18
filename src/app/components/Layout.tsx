/**
 * file: Layout.tsx
 * description: 应用布局骨架 — 侧边导航、内容区与底部播放条
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [component],[react],[layout]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 三段式布局：左侧固定导航、中间滚动内容区、底部全局播放条。
 *
 * details:
 * - 全局样式统一收敛到 styles/index.css，避免每次渲染重复注入 style 标签
 * - 内容区预留 pb-24，避免被底部播放条遮挡
 *
 * dependencies: react-router, ./Sidebar, ./AudioPlayer
 * exports: Layout
 * notes: Layout 作为路由根组件，通过 Outlet 渲染子路由。
 */

import { Outlet } from 'react-router';
import { Sidebar } from './Sidebar';
import { AudioPlayer } from './AudioPlayer';

export function Layout() {
  return (
    <div className="flex h-screen bg-[#0a0a12] overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto pb-24">
        <Outlet />
      </main>
      <AudioPlayer />
    </div>
  );
}
