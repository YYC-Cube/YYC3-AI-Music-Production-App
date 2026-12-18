/**
 * file: routes.tsx
 * description: 路由表 — 应用页面路由与 404 兜底
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [config],[react],[routing]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 定义基于 createBrowserRouter 的路由表，所有页面挂载在 Layout 之下。
 *
 * details:
 * - 六个功能页面：首页、创作、人声工作室、制作中心、我的曲库、热门
 * - 增加 path: '*' 兜底路由，未知路径渲染 404 页面
 *
 * dependencies: react-router, ./components/Layout, ./pages/*
 * exports: router
 * notes: 部署到子路径时需配置服务器 SPA fallback，否则深链刷新会 404。
 */

import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import Create from './pages/Create';
import VoiceStudio from './pages/VoiceStudio';
import ProductionStudio from './pages/ProductionStudio';
import Library from './pages/Library';
import Trending from './pages/Trending';
import NotFound from './pages/NotFound';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: 'create', Component: Create },
      { path: 'voice', Component: VoiceStudio },
      { path: 'production', Component: ProductionStudio },
      { path: 'library', Component: Library },
      { path: 'trending', Component: Trending },
      { path: '*', Component: NotFound },
    ],
  },
]);
