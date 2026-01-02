import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval, subMonths } from 'date-fns';
import { Expense, ExpenseCategory, ExpenseSummary, EXPENSE_CATEGORIES } from '@/types/expense';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  try {
    return format(parseISO(dateString), 'MMM d, yyyy');
  } catch {
    return dateString;
  }
}

export function formatDateShort(dateString: string): string {
  try {
    return format(parseISO(dateString), 'MM/dd/yyyy');
  } catch {
    return dateString;
  }
}

export function getCurrentMonthRange(): { start: Date; end: Date } {
  const now = new Date();
  return {
    start: startOfMonth(now),
    end: endOfMonth(now),
  };
}

export function calculateExpenseSummary(expenses: Expense[]): ExpenseSummary {
  const now = new Date();
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);

  // Total spending
  const totalSpending = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Monthly spending (current month)
  const monthlyExpenses = expenses.filter((exp) => {
    const expDate = parseISO(exp.date);
    return isWithinInterval(expDate, { start: currentMonthStart, end: currentMonthEnd });
  });
  const monthlySpending = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Average expense
  const averageExpense = expenses.length > 0 ? totalSpending / expenses.length : 0;

  // Category breakdown
  const categoryBreakdown = EXPENSE_CATEGORIES.reduce((acc, category) => {
    acc[category] = expenses
      .filter((exp) => exp.category === category)
      .reduce((sum, exp) => sum + exp.amount, 0);
    return acc;
  }, {} as Record<ExpenseCategory, number>);

  // Monthly trend (last 6 months)
  const monthlyTrend: { month: string; amount: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const monthDate = subMonths(now, i);
    const monthStart = startOfMonth(monthDate);
    const monthEnd = endOfMonth(monthDate);
    const monthExpenses = expenses.filter((exp) => {
      const expDate = parseISO(exp.date);
      return isWithinInterval(expDate, { start: monthStart, end: monthEnd });
    });
    const monthTotal = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    monthlyTrend.push({
      month: format(monthDate, 'MMM'),
      amount: monthTotal,
    });
  }

  return {
    totalSpending,
    monthlySpending,
    averageExpense,
    expenseCount: expenses.length,
    categoryBreakdown,
    monthlyTrend,
  };
}

export function generateCSV(expenses: Expense[]): string {
  const headers = ['Date', 'Category', 'Description', 'Amount'];
  const rows = expenses.map((exp) => [
    formatDateShort(exp.date),
    exp.category,
    `"${exp.description.replace(/"/g, '""')}"`,
    exp.amount.toFixed(2),
  ]);

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
}

export function downloadCSV(expenses: Expense[]): void {
  const csv = generateCSV(expenses);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `expenses_${format(new Date(), 'yyyy-MM-dd')}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function validateExpenseForm(data: {
  amount: string;
  category: string;
  description: string;
  date: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};

  // Amount validation
  const amount = parseFloat(data.amount);
  if (!data.amount || isNaN(amount)) {
    errors.amount = 'Please enter a valid amount';
  } else if (amount <= 0) {
    errors.amount = 'Amount must be greater than 0';
  } else if (amount > 1000000) {
    errors.amount = 'Amount cannot exceed $1,000,000';
  }

  // Category validation
  if (!data.category || !EXPENSE_CATEGORIES.includes(data.category as ExpenseCategory)) {
    errors.category = 'Please select a category';
  }

  // Description validation
  if (!data.description || data.description.trim().length === 0) {
    errors.description = 'Please enter a description';
  } else if (data.description.length > 200) {
    errors.description = 'Description must be less than 200 characters';
  }

  // Date validation
  if (!data.date) {
    errors.date = 'Please select a date';
  } else {
    try {
      const expenseDate = parseISO(data.date);
      const now = new Date();
      if (expenseDate > now) {
        errors.date = 'Date cannot be in the future';
      }
    } catch {
      errors.date = 'Please enter a valid date';
    }
  }

  return errors;
}
