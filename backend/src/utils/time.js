const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Converts an "HH:MM" time into minutes since midnight.
 * @param {string} value Time in 24-hour format.
 * @returns {number|null} Minutes, or null when the format is invalid.
 */
const toMinutes = (value) => {
  const match = TIME_PATTERN.exec(value || '');
  if (!match) {
    return null;
  }
  return Number(match[1]) * 60 + Number(match[2]);
};

/**
 * Checks that a "YYYY-MM-DD" value is a real calendar date.
 * @param {string} value Date to check.
 * @returns {boolean} True when the date exists.
 */
const isValidDate = (value) => {
  if (!DATE_PATTERN.test(value || '')) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

/**
 * Formats the local calendar date of a Date object as "YYYY-MM-DD".
 * @param {Date} date Date to format.
 * @returns {string} Local date.
 */
const toDateString = (date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

/**
 * Day of the week of a "YYYY-MM-DD" date (0 = Sunday, 6 = Saturday).
 * @param {string} value Date.
 * @returns {number} Day of the week.
 */
const weekdayOf = (value) => new Date(`${value}T00:00:00Z`).getUTCDay();

/**
 * Adds calendar days to a "YYYY-MM-DD" date.
 * @param {string} value Start date.
 * @param {number} days Days to add.
 * @returns {string} Resulting date.
 */
const addDays = (value, days) => {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

/**
 * True when two ranges in minutes overlap. A range that ends when the other
 * starts does not overlap.
 * @param {{ start: number, end: number }} a First range.
 * @param {{ start: number, end: number }} b Second range.
 * @returns {boolean} Whether the ranges overlap.
 */
const overlaps = (a, b) => a.start < b.end && b.start < a.end;

module.exports = { toMinutes, isValidDate, toDateString, weekdayOf, addDays, overlaps };
