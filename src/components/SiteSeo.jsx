import JsonLd from './JsonLd';
import { SITE_NAME, DEFAULT_DESCRIPTION, SOCIALS, siteBase } from '../config/seo';

// Site-wide structured data (WebSite + Organization) + optional search-engine verification metas.
// Mounted once at the app root. Verification metas render only when the env var is set.
export default function SiteSeo() {
  const base = siteBase() || undefined;

  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: base,
    description: DEFAULT_DESCRIPTION,
  };
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: base,
    ...(SOCIALS.length ? { sameAs: SOCIALS } : {}),
  };

  const gsc = import.meta.env.VITE_GSC_VERIFICATION;
  const bing = import.meta.env.VITE_BING_VERIFICATION;
  const yandex = import.meta.env.VITE_YANDEX_VERIFICATION;

  return (
    <>
      {gsc && <meta name="google-site-verification" content={gsc} />}
      {bing && <meta name="msvalidate.01" content={bing} />}
      {yandex && <meta name="yandex-verification" content={yandex} />}
      <JsonLd data={website} />
      <JsonLd data={organization} />
    </>
  );
}
