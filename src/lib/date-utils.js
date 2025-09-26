// Accepts Date, ISO, and Indian-style DD/MM/YYYY or DD-MM-YYYY (with optional time)
// Returns null when invalid.
export function parseDateSafe(value) {
    if (!value) return null;
    if (value instanceof Date) {
        return isNaN(value.getTime()) ? null : value;
    }

    const str = String(value).trim();
    if (!str) return null;

    // Try native parsing first (ISO or common formats)
    const native = new Date(str);
    if (!isNaN(native.getTime())) return native;

    // Fallback: "DD/MM/YYYY" or "DD-MM-YYYY" with optional "HH:mm[:ss]" after space/comma
    const m = str.match(
        /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:[ T,]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/
    );
    if (m) {
        const d = Number.parseInt(m[1], 10);
        const mo = Number.parseInt(m[2], 10) - 1;
        const y = Number.parseInt(m[3], 10);
        const hh = m[4] ? Number.parseInt(m[4], 10) : 0;
        const mm = m[5] ? Number.parseInt(m[5], 10) : 0;
        const ss = m[6] ? Number.parseInt(m[6], 10) : 0;
        const dt = new Date(y, mo, d, hh, mm, ss);
        return isNaN(dt.getTime()) ? null : dt;
    }

    return null;
}

// Formats to locale date string safely, returns "-" when invalid
export function formatDateSafe(value, locale = "en-IN", options) {
    const d = parseDateSafe(value);
    if (!d) return "-";
    try {
        return d.toLocaleDateString(locale, options);
    } catch {
        return "-";
    }
}

// Convenience helpers
export function isAfterNow(value) {
    const d = parseDateSafe(value);
    if (!d) return false;
    return d.getTime() > Date.now();
}

export function isBeforeNow(value) {
    const d = parseDateSafe(value);
    if (!d) return false;
    return d.getTime() < Date.now();
}

