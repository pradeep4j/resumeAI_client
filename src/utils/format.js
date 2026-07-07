// Shared display helpers for the editor + all resume templates. Keeping these in one place
// guarantees every template renders dates and links the same way (no per-template drift).

// Month/year display. <input type="month"> stores ISO "YYYY-MM" (day-level ISO "YYYY-MM-DD"
// is also accepted). Anything else (legacy free-text like "Jan 2021" or "2017") passes through
// unchanged so existing/sample resumes keep rendering.
export function formatMonthYear(value) {
  if (!value) return '';
  const s = String(value).trim();
  const m = s.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/);
  if (m) return `${m[2]}/${m[1]}`; // MM/YYYY
  return s;
}

// "MM/YYYY – MM/YYYY", "MM/YYYY – Present", or a single side when only one is set.
export function formatDateRange(start, end, current) {
  const s = formatMonthYear(start);
  const e = current ? 'Present' : formatMonthYear(end);
  if (!s && !e) return '';
  if (!s) return e;
  if (!e) return s;
  return `${s} – ${e}`;
}

// Turn a user-entered contact value into a usable href. type: 'email' | 'phone' | 'url' (default).
export function linkHref(value, type = 'url') {
  const v = String(value || '').trim();
  if (!v) return '';
  if (type === 'email') return `mailto:${v}`;
  if (type === 'phone') return `tel:${v.replace(/[^\d+]/g, '')}`;
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

// Strip protocol + trailing slash for a cleaner on-page label (the href keeps the full URL).
export function displayUrl(value) {
  return String(value || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
}
