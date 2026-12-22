// Calendar helpers. Dates are "YYYY-MM-DD" strings, exactly like the API uses,
// so comparing them is plain text comparison: "2027-01-09" < "2027-01-10".

// Today in Bangladesh, the same rule the server uses for "no booking in the past"
export function todayInDhaka() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
}

// Every day of a month as "YYYY-MM-DD", plus empty slots so day 1 lands on the right weekday.
// month is 0-based (0 = January), like JavaScript's Date.
export function monthGrid(year: number, month: number) {
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay(); // 0 = Sunday
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate(); // day 0 of next month = last day
  const cells: (string | null)[] = Array(firstWeekday).fill(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10));
  }
  return cells;
}

// "2027-01-05" to "2027-01-07" = 3 days (both ends count, like the server)
export function countDays(start: string, end: string) {
  const ms = new Date(`${end}T00:00:00Z`).getTime() - new Date(`${start}T00:00:00Z`).getTime();
  return Math.round(ms / 86_400_000) + 1;
}

// Does start..end touch any booked range? The same overlap rule as the server.
export function overlapsAny(start: string, end: string, ranges: { startDate: string; endDate: string }[]) {
  return ranges.some((r) => r.startDate <= end && r.endDate >= start);
}

// Is this day inside any of the ranges? (both ends included)
export function isInRanges(ymd: string, ranges: { startDate: string; endDate: string }[]) {
  return ranges.some((r) => r.startDate <= ymd && ymd <= r.endDate);
}
