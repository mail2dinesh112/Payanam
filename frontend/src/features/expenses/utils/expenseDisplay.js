import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';

export const CATEGORY_LABELS = {
  INDIVIDUAL: 'Individual',
  FAMILY: 'Family',
  COMMON: 'Common',
};

export const CATEGORY_ICONS = {
  INDIVIDUAL: 'ti-user',
  FAMILY: 'ti-home',
  COMMON: 'ti-users-group',
};

export const CATEGORY_STYLES = {
  INDIVIDUAL: 'bg-tint text-primary',
  FAMILY: 'bg-[#EAF0FB] text-[#3B5B9A]',
  COMMON: 'bg-[#FDF1DC] text-[#8A6B00]',
};

export const SPLIT_LABELS = {
  EQUAL_FAMILY: 'Equal per family',
  EQUAL_PERSON: 'Equal per person',
  CUSTOM: 'Custom amounts',
};

export function categoryLabel(category) {
  return CATEGORY_LABELS[category] ?? category ?? '—';
}

export function expenseDateLabel(value) {
  return formatDate(value);
}

export function money(value) {
  return formatCurrency(value);
}

export function balanceLabel(value) {
  if (value === null || value === undefined) return '—';

  const amount = Number(value);

  if (amount > 0) return `+${money(amount)}`;

  return money(amount);
}
