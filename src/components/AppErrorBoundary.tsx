import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface AppErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  AppErrorBoundaryState
> {
  declare props: Readonly<{ children: React.ReactNode }>;
  declare setState: React.Component<{ children: React.ReactNode }, AppErrorBoundaryState>['setState'];
  state: AppErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected workspace error'
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    if ((import.meta as any)?.env?.DEV) {
      console.error('[AppErrorBoundary]', error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      const isDev = Boolean((import.meta as any)?.env?.DEV);
      return (
        <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white border border-[#dddee1] rounded-[12px] p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[8px] bg-[#fff4e5] border border-[#ffd8a8] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-[#d97706]" />
              </div>
              <div>
                <h1 className="text-[17px] font-bold text-[#101214]">Something went wrong</h1>
                <p className="text-[12.5px] text-[#505258]">
                  စတူဒီယို မျက်နှာပြင် ခဏအမှားတက်သွားပါသည်။ ပြန်လည်ဖွင့်ကြည့်ပါ။
                </p>
              </div>
            </div>

            {isDev && this.state.errorMessage && (
              <div className="rounded-[6px] bg-[#fafbfc] border border-[#dddee1] px-3 py-2 text-[12px] font-mono text-[#b91c1c] break-words">
                {this.state.errorMessage}
              </div>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex-1 h-10 rounded-[6px] bg-[#1868db] hover:bg-[#0052cc] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload Studio</span>
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="h-10 px-4 rounded-[6px] border border-[#dddee1] bg-white hover:border-[#1868db] text-[#292a2e] text-[13.5px] font-semibold cursor-pointer transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
