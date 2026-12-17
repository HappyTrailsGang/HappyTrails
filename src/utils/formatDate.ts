/**
 * Format an ISO calendar date ('2025-04-18') as 'April 18, 2025'.
 *
 * Builds the Date from its parts rather than `new Date('2025-04-18')`: the string
 * form is parsed as midnight UTC, which displays as the previous day anywhere
 * west of Greenwich.
 */
export function formatCalendarDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}
