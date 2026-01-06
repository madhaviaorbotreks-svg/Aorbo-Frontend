/**
 * Formats a Date object into a "YYYY-MM-DD" string in UTC.
 */
export const formatDateToUTCString = (date: Date): string => {
  if (!(date instanceof Date) || isNaN(date.getTime())) {
    return '';
  }
  return new Date(date.getTime() - (date.getTimezoneOffset() * 60000 ))
    .toISOString()
    .split('T')[0];
};

/**
 * Parses a "YYYY-MM-DD" string into a Date object, interpreting it as UTC.
 */
export const parseUTCDateString = (dateString: string): Date => {
  return new Date(`${dateString}T00:00:00Z`);
};

/**
 * Formats a Date object for display, e.g., "Aug 18, 2025".
 * Uses UTC to prevent off-by-one day errors due to timezones.
 */
export const formatDateForDisplay = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

/**
 * Formats a Date object for display with time, e.g., "Aug 18, 2025, 12:34 PM".
 * Uses UTC to prevent off-by-one day errors due to timezones.
 */
export const formatDateTimeForDisplay = (date: Date): string => {
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'UTC',
        hour12: true,
    });
};


/**
 * Adds a specified number of months to a given date.
 */
export const addMonths = (date: Date, months: number): Date => {
  const newDate = new Date(date);
  newDate.setUTCMonth(newDate.getUTCMonth() + months);
  return newDate;
};

/**
 * Adds months to a date and sets it to the last day of that new month.
 */
export const addMonthsAndGoToEndOfMonth = (date: Date, months: number): Date => {
  const newDate = new Date(date);
  // Set month forward. Adding months + 1 to get to the start of the *next* month.
  newDate.setUTCMonth(newDate.getUTCMonth() + months + 1);
  // Set the day to 0. This makes the date the last day of the *previous* month.
  newDate.setUTCDate(0);
  return newDate;
};