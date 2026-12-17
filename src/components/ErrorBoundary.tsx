import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, AlertCircle, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { reportError } from '../services/errorReportingService.ts';

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorId: string | null;
  showDetails: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = {
    hasError: false,
    error: null,
    errorId: null,
    showDetails: false,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error, errorId: null, showDetails: false };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    reportError(error, {
      severity: 'fatal',
      type: 'react_boundary',
      componentStack: errorInfo.componentStack || undefined,
    }).then((id) => {
      this.setState({ errorId: id });
    });
  }

  handleReload = async () => {
    if (typeof window !== 'undefined') {
      try {
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
      } catch {
        // Ignore cache cleanup failures
      }
      window.location.href = window.location.pathname + '?v=' + Date.now();
    }
  };

  handleResetSession = async () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.clear();
        sessionStorage.clear();
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
      } catch {
        // Ignore cache cleanup failures
      }
      window.location.href = '/?reset=' + Date.now();
    }
  };

  toggleDetails = () => {
    this.setState((prev) => ({ showDetails: !prev.showDetails }));
  };

  override render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#FAF7F2] text-[#2C241D] font-['Plus_Jakarta_Sans',sans-serif]">
          <div className="max-w-md w-full p-6 sm:p-8 rounded-3xl bg-white border border-[#EBE3D5] shadow-xl text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100/80 text-amber-800 flex items-center justify-center">
              <AlertCircle className="w-7 h-7 text-amber-700" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#2C241D]">OttO encountered a gentle pause</h2>
              <p className="text-xs text-[#7A6E60] mt-1.5 leading-relaxed">
                An unexpected interface error occurred. This crash report has been automatically logged with Crashlytics so it can be fixed.
              </p>
            </div>

            {this.state.errorId && (
              <div className="p-2.5 rounded-xl bg-[#F8F5EF] border border-[#EDE4D6] font-mono text-[10px] text-[#7A6E60] select-all">
                Crash ID: {this.state.errorId}
              </div>
            )}

            {this.state.error && (
              <div className="text-left text-[11px]">
                <button
                  type="button"
                  onClick={this.toggleDetails}
                  className="w-full flex items-center justify-between py-1.5 px-3 rounded-lg bg-[#F8F5EF] text-[#7A6E60] hover:text-[#2C241D] font-medium transition-colors cursor-pointer"
                >
                  <span>Technical details</span>
                  {this.state.showDetails ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
                {this.state.showDetails && (
                  <div className="mt-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 font-mono text-[10px] space-y-1.5 max-h-48 overflow-y-auto break-all">
                    <div className="font-bold">{this.state.error.name}: {this.state.error.message}</div>
                    {this.state.error.stack && (
                      <div className="text-[9px] text-rose-700/80 whitespace-pre-wrap">
                        {this.state.error.stack.split('\n').slice(0, 5).join('\n')}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full py-3 px-4 rounded-xl bg-[#2C241D] text-white text-xs font-semibold hover:bg-[#3D3328] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Take a breath &amp; Reload OttO
              </button>

              <button
                type="button"
                onClick={this.handleResetSession}
                className="w-full py-2.5 px-4 rounded-xl bg-[#F8F5EF] border border-[#E0D7C6] text-[#6E6356] hover:text-[#2C241D] text-xs font-medium hover:bg-[#F2ECE0] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Session &amp; Return to Login
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

