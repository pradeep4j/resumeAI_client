import Seo from './Seo';

// Shared wrapper for legal pages: per-page <Seo> + a centered, readable prose container.
export default function LegalLayout({ title, path, description, lastUpdated, children }) {
  return (
    <div className="min-h-screen pt-28 px-6 pb-20">
      <Seo title={title} description={description} path={path} />
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-2 gradient-text">{title}</h1>
        {lastUpdated && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">Last updated: {lastUpdated}</p>
        )}
        <div className="space-y-4 text-gray-700 dark:text-gray-300 leading-relaxed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gray-900 dark:[&_h2]:text-white [&_h2]:pt-4 [&_a]:text-[#4248f5] dark:[&_a]:text-[#4248f5] [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1">

          {children}
        </div>
      </div>
    </div>
  );
}
