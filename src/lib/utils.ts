export function cn(...classes: Array<string | false | null | undefined | Record<string, boolean>>) {
  return classes
    .flatMap((c) => {
      if (typeof c === 'object' && c !== null) {
        return Object.entries(c)
          .filter(([, v]) => v)
          .map(([k]) => k);
      }
      return c ? [c] : [];
    })
    .filter(Boolean)
    .join(' ');
}

export function formatDateLabel(date: Date | string) {
  const value = date instanceof Date ? date : new Date(date);

  return Number.isNaN(value.getTime())
    ? 'Unscheduled'
    : new Intl.DateTimeFormat('en', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(value);
}
