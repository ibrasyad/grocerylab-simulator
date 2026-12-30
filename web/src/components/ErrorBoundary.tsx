import React from 'react';
import { AlertTriangle, RotateCcw, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
 children: React.ReactNode;
}

interface ErrorBoundaryState {
 hasError: boolean;
 errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
 constructor(props: ErrorBoundaryProps) {
 super(props);
 this.state = { hasError: false, errorMessage: '' };
  }

 static getDerivedStateFromError(error: Error): ErrorBoundaryState {
 return {
 hasError: true,
 errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

 componentDidCatch(error: Error, info: React.ErrorInfo): void {
 console.error('[GroceryLab ErrorBoundary]', error, info);
  }

 private handleResetView = () => {
 this.setState({ hasError: false, errorMessage: '' });
  };

 private handleReload = () => {
 if (typeof window !== 'undefined') {
 window.location.assign(window.location.pathname);
    }
  };

 render(): React.ReactNode {
 if (!this.state.hasError) {
 return this.props.children;
    }

 return (
      <div className="min-h-screen bg-paper text-ink flex items-center justify-center p-6">
        <div className="error-recovery-panel max-w-lg w-full bg-surface-elevated dark:bg-surface border border-border rounded-[12px] p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2.5 text-danger">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h1 className="text-base font-bold tracking-tight">Something went wrong in GroceryLab</h1>
          </div>

          <p className="text-xs text-muted leading-relaxed">
 The interface encountered an unexpected error. Your simulation configs remain safe—try resetting the view or reloading the default workspace.
          </p>

          {this.state.errorMessage && (
            <div className="p-3 rounded-lg border border-danger/25 bg-danger/5 text-xs font-mono text-danger break-words">
              {this.state.errorMessage}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
 type="button"
 onClick={this.handleResetView}
 className="flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold bg-[#526F46] text-[#F8F5ED] hover:bg-[#445D3A] dark:bg-[#8FB07F] dark:text-[#1A1916] dark:hover:bg-[#A2C293] transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Recover View</span>
            </button>

            <button
 type="button"
 onClick={this.handleReload}
 className="flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold border border-border bg-surface hover:bg-[#EDE5D7] dark:bg-surface-elevated dark:hover:bg-[#332F28] transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload Default Workspace</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
