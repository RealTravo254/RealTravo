export const CATEGORIES = [
  { id: 'hotel', label: 'Hotels' },
  { id: 'resort', label: 'Resorts' },
  { id: 'campsite', label: 'Campsites' },
  { id: 'airbnb', label: 'Stays' },
  { id: 'activity', label: 'Activities' },
  { id: 'guide', label: 'Guided tours' },
  { id: 'attraction', label: 'Attractions' },
];
export const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

// KES per USD lives in app_settings.kes_per_usd (default 130)
export const money = (n, cur = 'USD', rate = 130) => {
  if (n == null) return '';
  const v = cur === 'KES' ? Number(n) * rate : Number(n);
  return new Intl.NumberFormat('en', { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
};
export const dateText = (d) =>
  d ? new Date(d).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' }) : '';