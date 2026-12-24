/**
 * file: NotFound.tsx
 * description: 404 页面 — 未知路由的兜底展示
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [component],[page],[react]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 当访问不存在的路由时展示，引导用户返回首页。
 *
 * details:
 * - 使用 YYC³ 应用图标保持品牌一致
 * - 提供返回首页与返回浏览两个操作入口
 *
 * dependencies: react-router, lucide-react
 * exports: default NotFound
 * notes: 作为 routes.tsx 中 path: '*' 的兜底路由。
 */

import { Link, useLocation } from 'react-router';
import { Home, Music4 } from 'lucide-react';
import { useI18n } from '../context/I18nContext';

export default function NotFound() {
  const location = useLocation();
  const { t } = useI18n();

  return (
    <div className="min-h-full flex flex-col items-center justify-center px-8 text-center">
      <img
        src="/yyc3-icons/web/favicon-128.png"
        alt="YYC³ AI Music Production App"
        width={64}
        height={64}
        className="w-16 h-16 rounded-2xl object-contain mb-6"
      />
      <p className="text-7xl font-bold text-violet-500/30 leading-none mb-4">404</p>
      <h1 className="text-2xl text-white mb-3" style={{ fontWeight: 700 }}>
        {t('notFound.title')}
      </h1>
      <p className="text-gray-500 text-sm mb-8 max-w-md">
        {t('notFound.description', { path: location.pathname })}
      </p>
      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="flex items-center gap-2 px-6 py-3 rounded-full bg-violet-600 hover:bg-violet-500 text-white transition-colors"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          {t('notFound.backHome')}
        </Link>
        <Link
          to="/trending"
          className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white transition-colors border border-white/10"
        >
          <Music4 className="w-4 h-4" aria-hidden="true" />
          {t('notFound.exploreMusic')}
        </Link>
      </div>
    </div>
  );
}
