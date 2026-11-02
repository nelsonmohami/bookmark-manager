// UTC keeps server and client output identical (no hydration mismatch).
const dayMonthFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** Formats a date as `{day} {month}`, e.g. `5 Nov`. */
export const formatDayMonth = (date: Date) => dayMonthFormatter.format(date);
