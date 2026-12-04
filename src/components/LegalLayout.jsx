import Seo from './Seo';

export default function LegalLayout({ title, path, description, lastUpdated, children }) {
  return (
    <div className="min-h-screen pt-24 sm:pt-28 px-4 sm:px-6 pb-20">
      <Seo title={title} description={description} path={path} />
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 animate-fade-in">
          <h1 className="type-h1 gradient-text mb-2">{title}</h1>
          {lastUpdated && (
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Last updated: {lastUpdated}
            </p>
          )}
        </div>
        <div className="spatial-glass rounded-3xl p-6 sm:p-10 space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed [&_h2]:text-lg sm:[&_h2]:text-xl [&_h2]:font-bold [&_h2]:font-display [&_h2]:text-slate-900 dark:[&_h2]:text-white [&_h2]:pt-4 [&_a]:text-[#fc6203] dark:[&_a]:text-[#ff8538] [&_a]:underline-offset-2 hover:[&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5">
          {children}
        </div>
      </div>
    </div>
  );
}
