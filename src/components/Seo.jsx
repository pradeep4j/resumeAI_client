import { DEFAULT_TITLE, DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE, SITE_NAME, canonical, absoluteUrl } from '../config/seo';

// Per-page SEO head tags. React 19 hoists <title>/<meta>/<link> into <head> automatically,
// so this needs no react-helmet. Pass `path` for a stable canonical (falls back to the live path).
export default function Seo({ title, description, path, image, type = 'website', noindex = false }) {
  const fullTitle = title ? `${title} · ${SITE_NAME}` : DEFAULT_TITLE;
  const desc = description || DEFAULT_DESCRIPTION;
  const url = canonical(path || (typeof window !== 'undefined' ? window.location.pathname : '/'));
  const img = absoluteUrl(image || DEFAULT_OG_IMAGE);

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      {img && <meta property="og:image" content={img} />}

      <meta name="twitter:card" content={img ? 'summary_large_image' : 'summary'} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      {img && <meta name="twitter:image" content={img} />}
    </>
  );
}
