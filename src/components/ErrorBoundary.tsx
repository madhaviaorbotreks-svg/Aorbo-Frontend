import React, { Component, ErrorInfo, ReactNode } from 'react';
import { reportCrash } from '@/lib/crashReporter';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
    screenName?: string;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

/**
 * ErrorBoundary — wraps any subtree to catch React render errors.
 * Automatically reports to crash analytics and shows a fallback UI.
 */
export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        reportCrash(error, {
            screen_name: this.props.screenName || window.location.pathname,
            severity: 'fatal',
        });
        console.error('ErrorBoundary caught:', error, info.componentStack);
    }

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) return this.props.fallback;

            return (
                <div className="min-h-screen flex items-center justify-center bg-gray-50 p-8">
                    <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
                        <div className="text-5xl mb-4">⚠️</div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h2>
                        <p className="text-gray-500 text-sm mb-6">
                            An unexpected error occurred. Our team has been notified automatically.
                        </p>
                        <p className="text-xs text-gray-400 font-mono bg-gray-50 p-3 rounded mb-6 text-left break-all">
                            {this.state.error?.message}
                        </p>
                        <button
                            onClick={() => {
                                this.setState({ hasError: false, error: null });
                                window.location.reload();
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
                        >
                            Reload Page
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
