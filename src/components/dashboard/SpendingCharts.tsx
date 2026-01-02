'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, EmptyState } from '@/components/ui';
import { formatCurrency } from '@/lib/utils';
import { useExpenses } from '@/context/ExpenseContext';
import { EXPENSE_CATEGORIES, CATEGORY_COLORS } from '@/types/expense';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';

export function MonthlyTrendChart() {
  const { summary } = useExpenses();

  const hasData = summary.monthlyTrend.some((m) => m.amount > 0);

  if (!hasData) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Monthly Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={<BarChart3 className="w-10 h-10" />}
            title="No data yet"
            description="Add some expenses to see your monthly spending trend."
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Monthly Trend</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary.monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6b7280', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6b7280', fontSize: 12 }}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                formatter={(value) => [formatCurrency(Number(value) || 0), 'Spending']}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
              <Bar
                dataKey="amount"
                fill="#6366f1"
                radius={[4, 4, 0, 0]}
                maxBarSize={50}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function CategoryBreakdownChart() {
  const { summary } = useExpenses();

  const categoryData = EXPENSE_CATEGORIES.map((category) => ({
    name: category,
    value: summary.categoryBreakdown[category],
    color: CATEGORY_COLORS[category],
  })).filter((item) => item.value > 0);

  if (categoryData.length === 0) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Category Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={<PieChartIcon className="w-10 h-10" />}
            title="No data yet"
            description="Add some expenses to see your spending by category."
          />
        </CardContent>
      </Card>
    );
  }

  const totalSpending = categoryData.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Category Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => {
                  const numValue = Number(value) || 0;
                  return [
                    `${formatCurrency(numValue)} (${((numValue / totalSpending) * 100).toFixed(1)}%)`,
                    'Amount',
                  ];
                }}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
              <Legend
                layout="vertical"
                align="right"
                verticalAlign="middle"
                formatter={(value) => (
                  <span className="text-sm text-gray-600">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function CategoryList() {
  const { summary } = useExpenses();

  const categoryData = EXPENSE_CATEGORIES.map((category) => ({
    name: category,
    value: summary.categoryBreakdown[category],
    color: CATEGORY_COLORS[category],
  }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value);

  const totalSpending = categoryData.reduce((sum, item) => sum + item.value, 0);

  if (categoryData.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending by Category</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {categoryData.map((category) => {
          const percentage = totalSpending > 0 ? (category.value / totalSpending) * 100 : 0;

          return (
            <div key={category.name} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="font-medium text-gray-700">{category.name}</span>
                </div>
                <span className="text-gray-600">{formatCurrency(category.value)}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: category.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
