'use client';

import React from 'react';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui';
import { ExpenseForm } from '@/components/expenses';

export default function AddExpensePage() {
  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* Back Button */}
      <Link href="/">
        <Button variant="ghost" leftIcon={<ArrowLeft className="w-4 h-4" />}>
          Back to Dashboard
        </Button>
      </Link>

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Add Expense</h1>
        <p className="text-gray-500 mt-1">
          Track a new expense by filling out the form below
        </p>
      </div>

      {/* Expense Form */}
      <ExpenseForm />

      {/* Tips */}
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">Tips for tracking expenses</h4>
        <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
          <li>Be specific with descriptions to easily identify expenses later</li>
          <li>Choose the right category for better spending insights</li>
          <li>Add expenses as they happen to keep accurate records</li>
        </ul>
      </div>
    </div>
  );
}
