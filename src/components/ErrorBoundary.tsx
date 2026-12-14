import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Lỗi không xác định' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-sky-50">
          <div className="max-w-md w-full quest-card p-7 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-9 h-9" />
            </div>
            <h1 className="text-2xl font-display font-extrabold text-slate-900">
              Ôi, có sự cố nhỏ xảy ra!
            </h1>
            <p className="text-sm text-slate-600 font-medium">
              Dữ liệu học tập của bạn vẫn được bảo vệ an toàn trong thiết bị. Hãy tải lại trang để tiếp tục hành trình nhé.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-3d btn-3d-sky px-6 py-3"
            >
              <RotateCcw className="w-4 h-4" />
              Tải lại ứng dụng
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
