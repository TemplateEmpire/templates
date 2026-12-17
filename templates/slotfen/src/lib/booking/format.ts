/** Shows a booking time the way a person would say it, in the time zone the booking was made in. */
export function formatBookingTime(startsAt: string, timeZone = 'Europe/London'): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  }).format(new Date(startsAt));
}
