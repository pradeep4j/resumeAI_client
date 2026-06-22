// Central SEO config + helpers. VITE_SITE_URL is the public canonical/OG base
// (e.g. https://yourdomain.com) — distinct from VITE_API_URL (the api.* host).
export const SITE_NAME = 'ResumeAI';
export const DEFAULT_TITLE = 'ResumeAI — AI Resume Builder';
export const DEFAULT_DESCRIPTION =
  'Build a stunning, ATS-friendly resume in minutes with AI. Free templates, AI rewrites, JD tailoring and interview prep.';
// Optional default social-share image. Add the file to client/public/ and set the path to enable it.
export const DEFAULT_OG_IMAGE = '';

// Organization sameAs — fill with your real social profile URLs (left empty by default).
export const SOCIALS = [
  // 'https://twitter.com/yourhandle',
  // 'https://www.linkedin.com/company/yourcompany',
  // 'https://github.com/yourorg',
];

export function siteBase() {
  const fromEnv = import.meta.env.VITE_SITE_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
}

export function canonical(path = '/') {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${siteBase()}${p}`;
}

export function absoluteUrl(pathOrUrl) {
  if (!pathOrUrl) return undefined;
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  return `${siteBase()}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}
