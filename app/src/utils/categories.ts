export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  { id: 'bills', name: 'Bill Payments', icon: '📄', color: '#3B82F6' },
  { id: 'transfer', name: 'Money Transfer', icon: '💵', color: '#10B981' },
  { id: 'finance', name: 'Financial Services', icon: '🏦', color: '#6366F1' },
  { id: 'fuel', name: 'Fuel', icon: '⛽', color: '#EF4444' },
  { id: 'groceries', name: 'Groceries', icon: '🛒', color: '#F59E0B' },
  { id: 'food', name: 'Food & Dining', icon: '🍱', color: '#EC4899' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬', color: '#8B5CF6' },
  { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#F43F5E' },
  { id: 'health', name: 'Health', icon: '🏥', color: '#14B8A6' },
  { id: 'travel', name: 'Travel', icon: '✈️', color: '#06B6D4' },
  { id: 'miscellaneous', name: 'Miscellaneous', icon: '🔄', color: '#64748B' },
];

export const getCategoryById = (id: string): Category => {
  return CATEGORIES.find(c => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
};

export const getCategoryByName = (name: string): Category => {
  return CATEGORIES.find(c => c.name === name) || CATEGORIES[CATEGORIES.length - 1];
};
