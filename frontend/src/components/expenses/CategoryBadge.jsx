import React from 'react';
import {
  Utensils,
  Hotel,
  Car,
  ShoppingBag,
  Film,
  Fuel,
  ShoppingCart,
  Receipt,
} from 'lucide-react';
import { getCategoryColor } from '../../utils/formatters';

const ICONS = {
  Food: Utensils,
  Hotel: Hotel,
  Transport: Car,
  Fuel: Fuel,
  Groceries: ShoppingCart,
  Shopping: ShoppingBag,
  Entertainment: Film,
  Other: Receipt,
};

export const CategoryBadge = ({ category = 'Other', size = 'sm' }) => {
  const Icon = ICONS[category] || Receipt;
  const colors = getCategoryColor(category);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold select-none ${colors.bg} ${colors.text} ${colors.border}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{category}</span>
    </span>
  );
};
