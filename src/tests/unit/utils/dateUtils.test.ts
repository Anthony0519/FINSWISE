import * as dateUtil from '../../../src/utils/date.util';

describe('Date Utilities', () => {
  // Mock a fixed date for testing
  const mockDate = new Date('2025-05-10T12:00:00Z'); // May 10, 2025 at noon

  beforeEach(() => {
    jest.spyOn(global, 'Date').mockImplementation(() => mockDate as unknown as string);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('getFirstDayOfMonth', () => {
    it('should return the first day of the current month', () => {
      const result = dateUtil.getFirstDayOfMonth();
      expect(result.getDate()).toBe(1);
      expect(result.getMonth()).toBe(4); // May is 4 (0-indexed)
      expect(result.getFullYear()).toBe(2025);
    });

    it('should return the first day of a specific month', () => {
      const specificDate = new Date('2024-12-15');
      const result = dateUtil.getFirstDayOfMonth(specificDate);
      expect(result.getDate()).toBe(1);
      expect(result.getMonth()).toBe(11); // December is 11 (0-indexed)
      expect(result.getFullYear()).toBe(2024);
    });
  });

  describe('getLastDayOfMonth', () => {
    it('should return the last day of the current month', () => {
      const result = dateUtil.getLastDayOfMonth();
      expect(result.getDate()).toBe(31); // May has 31 days
      expect(result.getMonth()).toBe(4);
      expect(result.getFullYear()).toBe(2025);
    });

    it('should return the last day of a specific month', () => {
      const specificDate = new Date('2024-02-15');
      const result = dateUtil.getLastDayOfMonth(specificDate);
      expect(result.getDate()).toBe(29); // February 2024 has 29 days (leap year)
      expect(result.getMonth()).toBe(1); // February is 1 (0-indexed)
      expect(result.getFullYear()).toBe(2024);
    });
  });

  describe('getDateRangeForPeriod', () => {
    it('should return the correct date range for a day', () => {
      const { startDate, endDate } = dateUtil.getDateRangeForPeriod('day');

      expect(startDate.getHours()).toBe(0);
      expect(startDate.getMinutes()).toBe(0);
      expect(startDate.getSeconds()).toBe(0);

      expect(endDate.getHours()).toBe(23);
      expect(endDate.getMinutes()).toBe(59);
      expect(endDate.getSeconds()).toBe(59);

      expect(startDate.getDate()).toBe(mockDate.getDate());
      expect(endDate.getDate()).toBe(mockDate.getDate());
    });

    it('should return the correct date range for a month', () => {
      const { startDate, endDate } = dateUtil.getDateRangeForPeriod('month');

      expect(startDate.getDate()).toBe(1);
      expect(endDate.getDate()).toBe(31); // May has 31 days

      expect(startDate.getMonth()).toBe(mockDate.getMonth());
      expect(endDate.getMonth()).toBe(mockDate.getMonth());

      expect(startDate.getFullYear()).toBe(mockDate.getFullYear());
      expect(endDate.getFullYear()).toBe(mockDate.getFullYear());
    });

    it('should return the correct date range for a year', () => {
      const { startDate, endDate } = dateUtil.getDateRangeForPeriod('year');

      expect(startDate.getDate()).toBe(1);
      expect(startDate.getMonth()).toBe(0); // January

      expect(endDate.getDate()).toBe(31);
      expect(endDate.getMonth()).toBe(11); // December

      expect(startDate.getFullYear()).toBe(mockDate.getFullYear());
      expect(endDate.getFullYear()).toBe(mockDate.getFullYear());
    });
  });

  describe('formatDate', () => {
    it('should format a date correctly with default format', () => {
      const result = dateUtil.formatDate(new Date('2025-05-10'));
      expect(result).toBe('2025-05-10');
    });

    it('should format a date correctly with custom format', () => {
      const result = dateUtil.formatDate(new Date('2025-05-10T15:30:45'), 'MM/DD/YYYY HH:mm:ss');
      expect(result).toBe('05/10/2025 15:30:45');
    });
  });

  describe('calculateNextOccurrence', () => {
    it('should return the start date if it is in the future', () => {
      const futureDate = new Date('2025-06-10'); // Future date
      const result = dateUtil.calculateNextOccurrence(futureDate, 'monthly');
      expect(result.getTime()).toBe(futureDate.getTime());
    });

    it('should calculate the next daily occurrence correctly', () => {
      const pastDate = new Date('2025-05-09'); // One day before mockDate
      const result = dateUtil.calculateNextOccurrence(pastDate, 'daily');

      // Next occurrence should be May 11, 2025 (one day after mockDate)
      expect(result.getDate()).toBe(11);
      expect(result.getMonth()).toBe(4); // May
      expect(result.getFullYear()).toBe(2025);
    });

    it('should calculate the next monthly occurrence correctly', () => {
      const pastDate = new Date('2025-03-10'); // Two months before mockDate
      const result = dateUtil.calculateNextOccurrence(pastDate, 'monthly');

      // Next occurrence should be June 10, 2025
      expect(result.getDate()).toBe(10);
      expect(result.getMonth()).toBe(5); // June
      expect(result.getFullYear()).toBe(2025);
    });
  });

  describe('getDaysDifference', () => {
    it('should calculate the correct number of days between two dates', () => {
      const date1 = new Date('2025-05-05');
      const date2 = new Date('2025-05-10');

      const result = dateUtil.getDaysDifference(date1, date2);
      expect(result).toBe(5);
    });

    it('should return 0 for the same date', () => {
      const date = new Date('2025-05-10');
      const result = dateUtil.getDaysDifference(date, date);
      expect(result).toBe(0);
    });

    it('should handle dates with different times', () => {
      const date1 = new Date('2025-05-10T08:00:00');
      const date2 = new Date('2025-05-12T20:00:00');

      const result = dateUtil.getDaysDifference(date1, date2);
      expect(result).toBe(2); // Should be 2 days, ignoring time
    });
  });
});