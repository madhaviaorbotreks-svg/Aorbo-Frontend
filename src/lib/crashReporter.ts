/**
 * crashReporter.ts
 * Automatically captures and reports JS errors, unhandled promise rejections,
 * and React component errors to the backend crash analytics system.
 *
 * Usage:
 *   import { initCrashReporter } from '@/lib/crashReporter';
 *   initCrashReporter('vendor');   // in VendorLayout
 *   initCrashReporter('admin');    // in AdminLayout
 */

const API_BASE_URL = import.meta.env.DEV
    ? ''
    : (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001');

type PanelType = 'admin' | 'vendor';

let panelType: PanelType = 'vendor';
let initialized = false;

function getToken(): string | null {
    return localStorage.getItem('aorboToken') || localStorage.getItem('tempToken') || null;
}

function getBrowserInfo(): string {
    const ua = navigator.userAgent;
    if (ua.includes('Chrome')) return 'Chrome';
    if (ua.includes('Firefox')) return 'Firefox';
    if (ua.includes('Safari')) return 'Safari';
    if (ua.includes('Edge')) return 'Edge';
    return 'Unknown';
}

async function sendCrashReport(payload: {
    screen_name: string;
    error_message: string;
    stack_trace?: string;
    severity: 'fatal' | 'error' | 'warning' | 'info';
    metadata?: Record<string, any>;
}) {
    const token = getToken();
    if (!token) return; // Not logged in — skip

    const endpoint = panelType === 'admin'
        ? `${API_BASE_URL}/api/admin/crash-reports`
        : `${API_BASE_URL}/api/vendor/crash-reports`;

    try {
        await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({
                ...payload,
                session_id: sessionStorage.getItem('sessionId') || undefined,
                metadata: {
                    ...payload.metadata,
                    browser: getBrowserInfo(),
                    url: window.location.pathname,
                    app_version: panelType === 'admin' ? 'admin_panel' : 'vendor_panel',
                    timestamp: new Date().toISOString(),
                },
            }),
        });
    } catch {
        // Never throw from crash reporter — it would cause infinite loops
    }
}

/**
 * Capture a crash manually (e.g. from an ErrorBoundary)
 */
export function reportCrash(
    error: Error,
    context: { screen_name?: string; severity?: 'fatal' | 'error' | 'warning' | 'info' } = {}
) {
    sendCrashReport({
        screen_name: context.screen_name || window.location.pathname,
        error_message: error.message || String(error),
        stack_trace: error.stack,
        severity: context.severity || 'error',
    });
}

/**
 * Initialize global error listeners. Call once per panel on mount.
 */
export function initCrashReporter(panel: PanelType) {
    if (initialized) return;
    initialized = true;
    panelType = panel;

    // Generate a session ID for grouping crashes
    if (!sessionStorage.getItem('sessionId')) {
        sessionStorage.setItem('sessionId', `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
    }

    // Capture unhandled JS errors
    window.addEventListener('error', (event) => {
        // Skip cross-origin script errors (no useful info)
        if (!event.message || event.message === 'Script error.') return;

        sendCrashReport({
            screen_name: window.location.pathname,
            error_message: event.message,
            stack_trace: event.error?.stack || `${event.filename}:${event.lineno}:${event.colno}`,
            severity: 'error',
            metadata: {
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
            },
        });
    });

    // Capture unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
        const reason = event.reason;
        const message = reason instanceof Error
            ? reason.message
            : typeof reason === 'string'
            ? reason
            : JSON.stringify(reason);

        if (!message) return;

        sendCrashReport({
            screen_name: window.location.pathname,
            error_message: `Unhandled Promise Rejection: ${message}`,
            stack_trace: reason instanceof Error ? reason.stack : undefined,
            severity: 'error',
        });
    });
}

/**
 * Cleanup — call on unmount if needed
 */
export function destroyCrashReporter() {
    initialized = false;
}
