import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode; fallbackTitle?: string }, State> {
  constructor(props: { children: React.ReactNode; fallbackTitle?: string }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected rendering error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mv-panel rounded-2xl p-6 text-center space-y-3 border border-rose-500/30">
          <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto" />
          <h3 className="font-display text-lg font-semibold text-white">
            {this.props.fallbackTitle ?? 'Visualization Engine Fallback'}
          </h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="mv-btn-ghost mx-auto"
          >
            <RotateCcw className="w-4 h-4" /> Retry Module
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
