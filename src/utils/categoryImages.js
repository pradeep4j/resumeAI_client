// Category -> royalty-free image (Unsplash license: free for commercial use, no attribution).
// These are best-effort curated URLs; if any fails to load, the UI shows an electric indigo gradient
// fallback (see CATEGORY_FALLBACK) so cards never look broken. Swap URLs anytime, or point to
// bundled local images under client/public/ if you prefer no external dependency.
const MAP = {
  'Engineering': 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=640&q=70&auto=format&fit=crop',
  'Data & Analytics': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=640&q=70&auto=format&fit=crop',
  'Business': 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=640&q=70&auto=format&fit=crop',
  'Marketing': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=640&q=70&auto=format&fit=crop',
  'Creative': 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=640&q=70&auto=format&fit=crop',
  'Healthcare': 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=640&q=70&auto=format&fit=crop',
  'Education': 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=640&q=70&auto=format&fit=crop',
  'Finance': 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=640&q=70&auto=format&fit=crop',
};

export const categoryImage = (category) => MAP[category] || '';
export const CATEGORY_FALLBACK = 'from-[#4248f5]/30 to-indigo-500/20';

