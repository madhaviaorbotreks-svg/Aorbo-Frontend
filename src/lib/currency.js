export function formatINR(amount, withSymbol = true) {
    const formatted = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number.isFinite(amount) ? amount : 0);

    if (withSymbol) return formatted;
    // remove leading currency symbol while keeping local digit formatting
    return formatted.replace(/^₹\s?/, "");
}

