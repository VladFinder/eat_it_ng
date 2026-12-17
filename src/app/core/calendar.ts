// A menu date is a local calendar day. Only timestamps should be converted to UTC.
export function localDay(now = new Date()): string {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
}

export function shiftDay(day: string, offset: number): string {
  const date = new Date(day + 'T12:00:00');
  date.setDate(date.getDate() + offset);
  return localDay(date);
}

export function weekDays(start: string) {
  return Array.from({ length: 7 }, (_, index) => {
    const value = shiftDay(start, index);
    const date = new Date(value + 'T12:00:00');
    return {
      value,
      weekday: date.toLocaleDateString('ru-RU', { weekday: 'short' }),
      label: date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
      fullLabel: date.toLocaleDateString('ru-RU', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    };
  });
}
