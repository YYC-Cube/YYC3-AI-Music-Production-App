/**
 * file: ErrorBoundary.tsx
 * description: 全局错误边界 — 捕获渲染异常并提供恢复入口
 * author: YYC³ Team
 * version: v1.0.0
 * created: 2026-12-18
 * updated: 2026-12-18
 * status: active
 * tags: [component],[react],[error-handling]
 *
 * copyright: YYC³ Team
 * license: MIT
 *
 * brief: 捕获子树渲染期异常，展示错误摘要与「返回首页」恢复路径，避免整站白屏。
 *
 * details:
 * - React 声明式错误边界，仅能捕获渲染期与生命周期错误
 * - 降级 UI 提供重试（重置 state）与返回首页两个动作
 * - 暂以英文兜底文案渲染（错误态不依赖 i18n 词条，避免词条本身异常时二次崩溃）
 *
 * dependencies: react, react-router
 * exports: ErrorBoundary
 * notes: 事件回调与异步代码中的错误不经过此处，需在使用处自行 try/catch。
 */

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // 开发态输出组件栈便于定位；生产态避免打印用户无关细节
    if (import.meta.env.DEV) {
      console.error('[ErrorBoundary]', error, info.componentStack);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, message: null });
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        className="min-h-screen flex flex-col items-center justify-center px-8 text-center bg-[#0a0a12]"
      >
        <img
          src="/yyc3-icons/web/favicon-128.png"
          alt="YYC³ AI Music Production App"
          width={56}
          height={56}
          className="w-14 h-14 rounded-2xl object-contain mb-6"
        />
        <h1 className="text-xl text-white mb-2" style={{ fontWeight: 700 }}>
          页面出现了点问题
        </h1>
        <p className="text-gray-500 text-sm mb-1 max-w-md">
          界面渲染遇到异常，你可以重试或返回首页。
        </p>
        {this.state.message && import.meta.env.DEV && (
          <code className="text-xs text-red-400/80 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4 max-w-lg break-all">
            {this.state.message}
          </code>
        )}
        <div className="flex items-center gap-3 mt-4">
          <button
            type="button"
            onClick={this.handleReset}
            className="px-6 py-3 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-sm transition-colors"
          >
            重试
          </button>
          <button
            type="button"
            onClick={this.handleGoHome}
            className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white text-sm border border-white/10 transition-colors"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }
}
