import React from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
  showDetail: boolean;
  reloading: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '', showDetail: false, reloading: false };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, message: error?.message || 'Lỗi không xác định' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  handleCleanReload = async () => {
    this.setState({ reloading: true });
    try {
      // Clear stale chunk reload throttle so fresh bundles load cleanly
      window.sessionStorage.removeItem('eq4_chunk_reload_at');
    } catch {
      // Ignore storage restrictions
    }
    try {
      // Unregister stale Service Workers & clear HTTP CacheStorage (NEVER touches student localStorage progress!)
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister().catch(() => false)));
      }
      if ('caches' in window) {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((k) => window.caches.delete(k).catch(() => false)));
      }
    } catch {
      // Ignore SW/Cache API restrictions
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const msgLower = this.state.message.toLowerCase();
      const isChunkError =
        msgLower.includes('dynamically imported module') ||
        msgLower.includes('loading chunk') ||
        msgLower.includes('failed to fetch') ||
        msgLower.includes('importing a module script failed');

      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-sky-50">
          <div className="max-w-md w-full quest-card p-7 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-9 h-9" />
            </div>
            <h1 className="text-2xl font-display font-extrabold text-slate-900">
              Ôi, có sự cố nhỏ xảy ra!
            </h1>
            <p className="text-sm text-slate-600 font-medium leading-relaxed">
              {isChunkError
                ? 'Ứng dụng vừa được cập nhật phiên bản mới nên bộ nhớ tạm trình duyệt cần làm mới. Dữ liệu học tập của bạn vẫn an toàn!'
                : 'Dữ liệu học tập của bạn vẫn được bảo vệ an toàn trong thiết bị. Hãy bấm tải lại để hệ thống tự làm sạch bộ nhớ tạm và tiếp tục nhé.'}
            </p>
            <button
              type="button"
              disabled={this.state.reloading}
              onClick={() => void this.handleCleanReload()}
              className="btn-3d btn-3d-sky px-6 py-3 disabled:opacity-60"
            >
              <RotateCcw className={`w-4 h-4 ${this.state.reloading ? 'animate-spin' : ''}`} />
              {this.state.reloading ? 'Đang làm mới...' : 'Tải lại ứng dụng'}
            </button>

            {this.state.message && (
              <div className="pt-2 border-t border-slate-100 text-left">
                <button
                  type="button"
                  onClick={() => this.setState((prev) => ({ showDetail: !prev.showDetail }))}
                  className="w-full flex items-center justify-center gap-1 text-[11px] font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <span>Chi tiết kỹ thuật</span>
                  {this.state.showDetail ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
                {this.state.showDetail && (
                  <div className="mt-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-600 break-words max-h-28 overflow-y-auto">
                    {this.state.message}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
