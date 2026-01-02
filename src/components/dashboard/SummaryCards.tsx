'use client';

import React from 'react';
import { DollarSign, TrendingUp, Receipt, PieChart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui';
import { formatCurrency } from '@/lib/utils';
import { useExpenses } from '@/context/ExpenseContext';
import { EXPENSE_CATEGORIES, CATEGORY_COLORS, ExpenseCategory } from '@/types/expense';

interface SummaryCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  iconBgColor: string;
  iconColor: string;
}

function SummaryCard({ title, value, subtitle, icon, iconBgColor, iconColor }: SummaryCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: iconBgColor }}
        >
          <span style={{ color: iconColor }}>{icon}</span>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900 truncate">{value}</p>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export function SummaryCards() {
  const { summary } = useExpenses();

  // Find top category
  const topCategory = EXPENSE_CATEGORIES.reduce<{ category: ExpenseCategory; amount: number } | null>(
    (top, category) => {
      const amount = summary.categoryBreakdown[category];
      if (!top || amount > top.amount) {
        return { category, amount };
      }
      return top;
    },
    null
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Total Spending */}
      <SummaryCard
        title="Total Spending"
        value={formatCurrency(summary.totalSpending)}
        subtitle={`${summary.expenseCount} expenses`}
        icon={<DollarSign className="w-6 h-6" />}
        iconBgColor="#dbeafe"
        iconColor="#2563eb"
      />

      {/* This Month */}
      <SummaryCard
        title="This Month"
        value={formatCurrency(summary.monthlySpending)}
        icon={<TrendingUp className="w-6 h-6" />}
        iconBgColor="#dcfce7"
        iconColor="#16a34a"
      />

      {/* Average Expense */}
      <SummaryCard
        title="Average Expense"
        value={formatCurrency(summary.averageExpense)}
        icon={<Receipt className="w-6 h-6" />}
        iconBgColor="#fef3c7"
        iconColor="#d97706"
      />

      {/* Top Category */}
      <SummaryCard
        title="Top Category"
        value={topCategory?.category || 'N/A'}
        subtitle={topCategory ? formatCurrency(topCategory.amount) : undefined}
        icon={<PieChart className="w-6 h-6" />}
        iconBgColor={topCategory ? `${CATEGORY_COLORS[topCategory.category]}20` : '#f3f4f6'}
        iconColor={topCategory ? CATEGORY_COLORS[topCategory.category] : '#6b7280'}
      />
    </div>
  );
}
