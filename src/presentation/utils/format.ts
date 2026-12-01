const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatDateTime(date: Date): string {
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date);
}
