/**
 * file: main.tsx
 * description: 浏览器入口 — 挂载 React 根节点并引入全局样式
 * author: YYC³ Team
 * version: v1.1.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [entry],[react],[style]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 定位 #root 容器并以 StrictMode 挂载应用根组件。
 *
 * details:
 * - 显式校验根节点存在，缺失时抛出可定位的错误而非依赖非空断言
 * - 引入全局样式（Tailwind、主题变量、动画关键帧）
 *
 * dependencies: react, react-dom
 * exports: 无（入口模块）
 * notes: 挂载失败时输出明确错误信息，便于排查构建产物路径问题。
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';
import { initMonitoring } from './app/utils/monitoring';
import './styles/index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('未找到根节点 #root，请检查 index.html 是否正确引入了构建产物');
}

// 前端监控：Web Vitals + 运行时错误（零依赖，生产态静默队列）
initMonitoring();

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
