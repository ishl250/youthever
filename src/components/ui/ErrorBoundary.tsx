import React from 'react';
import { Button } from './button';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F8F4] px-6 py-16">
          <div className="max-w-md w-full rounded-lg border border-[#D8E2DC] bg-white p-8 text-center">
            <h1 className="font-display text-2xl font-bold text-[#222C29] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#4D5B56] mb-6">
              An unexpected display issue occurred. Please reload this view to continue.
            </p>
            <Button onClick={() => window.location.reload()}>Reload Page</Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
