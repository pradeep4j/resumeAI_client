// Legal pages config. Edit CONTACT_EMAIL/COMPANY, and toggle visibility per page.
// 3 levels: `enabled` (route mounts in App.jsx) · `showInFooter` (footer link) · sitemap
// (managed in client/public/sitemap.xml). Kept free of page imports to avoid circular deps.
export const CONTACT_EMAIL = 'support@yourdomain.com';
export const COMPANY = 'ResumeAI';

export const LEGAL_PAGES = [
  { path: '/about', label: 'About', enabled: true, showInFooter: true },
  { path: '/contact', label: 'Contact', enabled: true, showInFooter: true },
  { path: '/terms', label: 'Terms', enabled: true, showInFooter: true },
  { path: '/privacy', label: 'Privacy', enabled: true, showInFooter: true },
  // /refund ships direct-URL-only (no footer link, not in sitemap) until you choose to surface it.
  { path: '/refund', label: 'Refund Policy', enabled: true, showInFooter: false },
];
