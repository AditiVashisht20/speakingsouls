// The API returns event_date as "YYYY-MM-DD" (sometimes with a "T…" suffix)
// and event_time as "HH:MM:SS". Parse them as local values, not UTC.

export function parseEventDate(value) {
  if (!value) return null;
  const [y, m, d] = String(value).split('T')[0].split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

// The one date format shown across the site and admin panel: DD-MM-YYYY.
// Accepts "YYYY-MM-DD", "YYYY-MM-DD HH:MM:SS" or "YYYY-MM-DDT…"; returns '' if unparseable.
export function formatDMY(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || '').trim());
  return match ? `${match[3]}-${match[2]}-${match[1]}` : '';
}

export function formatEventDate(value) {
  const date = parseEventDate(value);
  if (!date) return { day: '--', month: '', weekday: '', full: '' };
  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: date.toLocaleDateString('en-IN', { month: 'short' }),
    weekday: date.toLocaleDateString('en-IN', { weekday: 'short' }),
    full: formatDMY(value),
  };
}

export function formatEventTime(value) {
  if (!value) return '';
  const [h, m] = String(value).split(':').map(Number);
  if (Number.isNaN(h)) return '';
  const date = new Date();
  date.setHours(h, m || 0, 0, 0);
  return date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
}

// "4:00 PM – 7:00 PM", or just the start time when no end time is set.
export function formatEventTimeRange(start, end) {
  const from = formatEventTime(start);
  const to = formatEventTime(end);
  if (from && to) return `${from} – ${to}`;
  return from || to;
}

export function isUpcoming(event) {
  const date = parseEventDate(event?.event_date);
  if (!date) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today;
}

export function titleCase(text = '') {
  return String(text)
    .trim()
    .toLowerCase()
    .replace(/(^|[\s-])(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase());
}
