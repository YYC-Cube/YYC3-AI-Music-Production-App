/**
 * file: routes.tsx
 * description: 路由表 — 应用页面路由、懒加载与 404 兜底
 * author: YYC³ Team
 * version: v1.2.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [config],[react],[routing],[performance]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 定义基于 createBrowserRouter 的路由表，页面级懒加载缩小首屏体积。
 *
 * details:
 * - 六个功能页面按路由懒加载（React.lazy + dynamic import）
 * - 使用 react-router 的 lazy 路由属性（组件随 chunk 一起传输）
 * - 增加 path: '*' 兜底路由，未知路径渲染 404 页面
 * - 首页保持静态导入以保 LCP；其余页面全部按需加载
 *
 * dependencies: react-router, ./components/Layout, ./pages/*
 * exports: router
 * notes: 部署到子路径时需配置服务器 SPA fallback，否则深链刷新会 404。
 */

import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import Home from './pages/Home';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      // 首页：静态导入，首屏直达，保 LCP
      { index: true, Component: Home },

      // 其余页面：懒加载，减小首屏 JS 体积
      {
        path: 'create',
        lazy: async () => {
          const { default: Component } = await import('./pages/Create');
          return { Component };
        },
      },
      {
        path: 'voice',
        lazy: async () => {
          const { default: Component } = await import('./pages/VoiceStudio');
          return { Component };
        },
      },
      {
        path: 'production',
        lazy: async () => {
          const { default: Component } = await import('./pages/ProductionStudio');
          return { Component };
        },
      },
      {
        path: 'library',
        lazy: async () => {
          const { default: Component } = await import('./pages/Library');
          return { Component };
        },
      },
      {
        path: 'trending',
        lazy: async () => {
          const { default: Component } = await import('./pages/Trending');
          return { Component };
        },
      },
      {
        path: '*',
        lazy: async () => {
          const { default: Component } = await import('./pages/NotFound');
          return { Component };
        },
      },
    ],
  },
]);
