// Renders a JSON-LD <script>. Valid anywhere in the DOM for crawlers (need not be in <head>).
export default function JsonLd({ data }) {
  if (!data) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
