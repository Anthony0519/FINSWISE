/**
 * Date utility functions for the finance application
 */

/**
 * Get the first day of the current year
 * @returns Date object representing the first day of the current year
 */
export const getFirstDayOfYear = (date: Date = new Date()): Date => {
  return new Date(date.getFullYear(), 0, 1);
};

export const getLastDayOfYear = (date: Date = new Date()): Date => {
  return new Date(date.getFullYear(), 11, 31);
};

/**
 * Get the first day of the current month
 * @returns Date object representing the first day of the current month
 */
export const getFirstDayOfMonth = (date: Date = new Date()): Date => {
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

/**
 * Get the last day of the current month
 * @returns Date object representing the last day of the current month
 */
export const getLastDayOfMonth = (date: Date = new Date()): Date => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
};

/**
 * Get the first day of the week
 * @param date Date to get the week for
 * @returns Date object representing the first day of the week (Sunday)
 */
export const getFirstDayOfWeek = (date: Date = new Date()): Date => {
  const day = date.getDay();
  return new Date(date.setDate(date.getDate() - day));
};

/**
 * Get the last day of the week
 * @param date Date to get the week for
 * @returns Date object representing the last day of the week (Saturday)
 */
export const getLastDayOfWeek = (date: Date = new Date()): Date => {
  const day = date.getDay();
  return new Date(date.setDate(date.getDate() - day + 6));
};

/**
 * Get a date range for a specified period
 * @param period The time period ('day', 'week', 'month', 'quarter', 'year')
 * @param date Optional date to base the range on
 * @returns Object with start and end dates
 */
export const getDateRangeForPeriod = (
  period: 'day' | 'week' | 'month' | 'quarter' | 'year',
  date: Date = new Date()
): { startDate: Date; endDate: Date } => {
  const now = new Date(date);
  let startDate: Date;
  let endDate: Date;

  switch (period) {
    case 'day':
      startDate = new Date(now.setHours(0, 0, 0, 0));
      endDate = new Date(now.setHours(23, 59, 59, 999));
      break;
    case 'week':
      startDate = getFirstDayOfWeek(now);
      startDate.setHours(0, 0, 0, 0);
      endDate = getLastDayOfWeek(now);
      endDate.setHours(23, 59, 59, 999);
      break;
    case 'month':
      startDate = getFirstDayOfMonth(now);
      startDate.setHours(0, 0, 0, 0);
      endDate = getLastDayOfMonth(now);
      endDate.setHours(23, 59, 59, 999);
      break;
    case 'quarter':
      const quarter = Math.floor(now.getMonth() / 3);
      startDate = new Date(now.getFullYear(), quarter * 3, 1);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), quarter * 3 + 3, 0);
      endDate.setHours(23, 59, 59, 999);
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), 11, 31);
      endDate.setHours(23, 59, 59, 999);
      break;
    default:
      startDate = new Date(now.setHours(0, 0, 0, 0));
      endDate = new Date(now.setHours(23, 59, 59, 999));
  }

  return { startDate, endDate };
};

/**
 * Format a date according to the specified format
 * @param date The date to format
 * @param format The format string ('YYYY-MM-DD', 'MM/DD/YYYY', etc.)
 * @returns Formatted date string
 */
export const formatDate = (date: Date, format: string = 'YYYY-MM-DD'): string => {
  const year = date.getFullYear().toString();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');

  const weekdays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const weekday = weekdays[date.getDay()]

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
    .replace('DDD', weekday);
};

/**
 * Calculate the next occurrence of a recurring event
 * @param startDate The start date of the recurring event
 * @param frequency The frequency of the event ('daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly')
 * @param currentDate Optional current date to base the calculation on
 * @returns Date of the next occurrence
 */
export const calculateNextOccurrence = (
  startDate: Date,
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly',
  currentDate: Date = new Date()
): Date => {
  const start = new Date(startDate);
  const now = new Date(currentDate);

  // If the start date is in the future, the next occurrence is the start date
  if (start > now) {
    return start;
  }

  let nextDate = new Date(start);

  // Calculate the next occurrence based on frequency
  switch (frequency) {
    case 'daily':
      nextDate.setDate(now.getDate() + 1);
      break;
    case 'weekly':
      nextDate = new Date(start);
      while (nextDate <= now) {
        nextDate.setDate(nextDate.getDate() + 7);
      }
      break;
    case 'biweekly':
      nextDate = new Date(start);
      while (nextDate <= now) {
        nextDate.setDate(nextDate.getDate() + 14);
      }
      break;
    case 'monthly':
      nextDate = new Date(start);
      while (nextDate <= now) {
        nextDate.setMonth(nextDate.getMonth() + 1);
      }
      break;
    case 'quarterly':
      nextDate = new Date(start);
      while (nextDate <= now) {
        nextDate.setMonth(nextDate.getMonth() + 3);
      }
      break;
    case 'yearly':
      nextDate = new Date(start);
      while (nextDate <= now) {
        nextDate.setFullYear(nextDate.getFullYear() + 1);
      }
      break;
  }

  return nextDate;
};

/**
 * Get the difference between two dates in days
 * @param date1 The first date
 * @param date2 The second date (default: current date)
 * @returns Number of days between the dates
 */
export const getDaysDifference = (date1: Date, date2: Date = new Date()): number => {
  const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
  const firstDate = new Date(date1);
  const secondDate = new Date(date2);

  // Set both dates to midnight to ignore time portion
  firstDate.setHours(0, 0, 0, 0);
  secondDate.setHours(0, 0, 0, 0);

  // Calculate the difference in days
  return Math.round(Math.abs((firstDate.getTime() - secondDate.getTime()) / oneDay));
};