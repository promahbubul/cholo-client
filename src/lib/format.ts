// ৳3,500
export function formatPrice(amount: number) {
  return `৳${amount.toLocaleString("en-US")}`;
}

// "2027-01-10" → "10 Jan 2027". The date is read as UTC, like the server stores it,
// so it never shows the day before because of the time zone.
export function formatDate(ymd: string) {
  return new Date(`${ymd.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// "manual" → "Manual"
export function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// "2026-12" → "Dec" (short) or "Dec 2026" (long), for chart labels
export function formatMonth(ym: string, long = false) {
  return new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("en-GB", {
    month: "short",
    ...(long && { year: "numeric" }),
    timeZone: "UTC",
  });
}
