// Template id -> display name + free/price. Used for Dashboard badges and pricing.
export const TEMPLATE_META = {
  modern: { name: 'Modern', free: true },
  professional: { name: 'Professional', free: true },
  creative: { name: 'Creative', free: true },
  'premium-1': { name: 'Executive Pro', free: false, price: '$9.99' },
  'premium-2': { name: 'Tech Innovator', free: false, price: '$9.99' },
  'premium-3': { name: 'Designer Elite', free: false, price: '$14.99' },
  'premium-4': { name: 'Academic Scholar', free: false, price: '$14.99' },
};

export const templateMeta = (id) => TEMPLATE_META[id] || { name: id || 'Resume', free: true };
