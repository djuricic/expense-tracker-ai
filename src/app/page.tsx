'use client';

import React from 'react';
import { Plus, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button, Loading } from '@/components/ui';
import { SummaryCards, MonthlyTrendChart, CategoryBreakdownChart, CategoryList } from '@/components/dashboard';
import { useExpenses } from '@/context/ExpenseContext';

export default function DashboardPage() {
  const { expenses, isLoading } = useExpenses();

  if (isLoading) {
    return <Loading size="lg" text="Loading dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Track your spending and manage your expenses
          </p>
        </div>
        <Link href="/add">
          <Button leftIcon={<Plus className="w-4 h-4" />}>
            Add Expense
          </Button>
        </Link>
      </div>

      {/* Summary Cards */}
      <SummaryCards />

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyTrendChart />
        <CategoryBreakdownChart />
      </div>

      {/* Category List & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryList />

        {/* Quick Actions */}
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-semibold mb-2">Quick Actions</h3>
          <p className="text-indigo-100 mb-4">
            Manage your expenses efficiently with these quick actions.
          </p>
          <div className="space-y-3">
            <Link href="/add" className="block">
              <div className="bg-white/10 hover:bg-white/20 transition-colors rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Plus className="w-5 h-5" />
                  <span className="font-medium">Add New Expense</span>
                </div>
                <ArrowRight className="w-5 h-5" />
              </div>
            </Link>
            <Link href="/expenses" className="block">
              <div className="bg-white/10 hover:bg-white/20 transition-colors rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <span className="font-medium">View All Expenses</span>
                </div>
                <ArrowRight className="w-5 h-5" />
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Empty State for New Users */}
      {expenses.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-indigo-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Start Tracking Your Expenses
            </h3>
            <p className="text-gray-500 mb-6">
              Add your first expense to begin tracking your spending habits and gain insights into your finances.
            </p>
            <Link href="/add">
              <Button size="lg">Add Your First Expense</Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
