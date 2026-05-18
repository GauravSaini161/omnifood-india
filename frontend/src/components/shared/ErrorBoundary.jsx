import { Component } from 'react';
import { Link } from 'react-router-dom';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
          style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
          <div className="text-6xl mb-6">⚠️</div>
          <h1 className="font-display text-3xl font-bold mb-3">Something went wrong</h1>
          <p className="text-slate-500 mb-8 max-w-sm">An unexpected error occurred. Please try refreshing the page.</p>
          <div className="flex gap-3">
            <button onClick={() => window.location.reload()}
              className="btn-brand px-6 py-2.5 rounded-xl text-sm">
              Refresh page
            </button>
            <Link to="/" className="btn-ghost-light px-6 py-2.5 rounded-xl text-sm">
              Go home
            </Link>
          </div>
          {import.meta.env.DEV && (
            <pre className="mt-8 text-xs text-red-400 text-left bg-red-500/10 p-4 rounded-xl max-w-2xl overflow-auto">
              {this.state.error?.toString()}
            </pre>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}
