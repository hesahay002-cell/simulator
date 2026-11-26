import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends React.Component<{children: React.ReactNode}, ErrorBoundaryState> {
  state: ErrorBoundaryState = {hasError: false};

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#070b14] text-slate-200 flex items-center justify-center p-6">
          <div className="glass-panel max-w-md w-full rounded-2xl p-6 space-y-4 text-center">
            <h1 className="text-lg font-bold text-slate-50">PrismLab Studio Recovery</h1>
            <p className="text-sm text-slate-400">
              Something interrupted the studio preview. Resetting saved workspace data restores all built-in labs.
            </p>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem('prismlab_saved_simulations_v1');
                } catch {
                  // ignore
                }
                window.location.reload();
              }}
              className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 cursor-pointer"
            >
              Reset Workspace &amp; Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);
