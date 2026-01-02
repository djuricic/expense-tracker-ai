'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { Button, Loading } from '@/components/ui';
import { ExpenseList } from '@/components/expenses';
import { useExpenses } from '@/context/ExpenseContext';

export default function ExpensesPage() {
  const { isLoading } = useExpenses();

  if (isLoading) {
    return <Loading size="lg" text="Loading expenses..." />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="text-gray-500 mt-1">
            View, search, and manage all your expenses
          </p>
        </div>
        <Link href="/add">
          <Button leftIcon={<Plus className="w-4 h-4" />}>
            Add Expense
          </Button>
        </Link>
      </div>

      {/* Expense List */}
      <ExpenseList />
    </div>
  );
}
