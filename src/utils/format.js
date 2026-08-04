// Shared display helpers for the editor + all resume templates. Keeping these in one place
// guarantees every template renders dates and links the same way (no per-template drift).

// Month/day/year display. Handles full ISO "YYYY-MM-DD" as "MM/DD/YYYY"
// and "YYYY-MM" as "MM/YYYY". Legacy free-text passes through unchanged.
export function formatMonthYear(value) {
  if (!value) return '';
  const s = String(value).trim();
  const full = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (full) return `${full[2]}/${full[3]}/${full[1]}`; // MM/DD/YYYY
  const ym = s.match(/^(\d{4})-(\d{2})$/);
  if (ym) return `${ym[2]}/${ym[1]}`; // MM/YYYY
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
