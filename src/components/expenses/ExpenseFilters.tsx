'use client';

import React from 'react';
import { Search, X, Filter } from 'lucide-react';
import { Button, Input, Select, Card, CardContent } from '@/components/ui';
import { EXPENSE_CATEGORIES } from '@/types/expense';
import { useExpenses } from '@/context/ExpenseContext';

const categoryFilterOptions = [
  { value: 'All', label: 'All Categories' },
  ...EXPENSE_CATEGORIES.map((cat) => ({ value: cat, label: cat })),
];

export function ExpenseFilters() {
  const { filters, setFilters, resetFilters, filteredExpenses, expenses } = useExpenses();

  const hasActiveFilters =
    filters.search ||
    filters.category !== 'All' ||
    filters.dateFrom ||
    filters.dateTo;

  return (
    <Card className="mb-6">
      <CardContent className="py-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <Input
              placeholder="Search expenses..."
              value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>

          {/* Category Filter */}
          <div className="w-full lg:w-48">
            <Select
              value={filters.category}
              onChange={(e) =>
                setFilters({ category: e.target.value as typeof filters.category })
              }
              options={categoryFilterOptions}
            />
          </div>

          {/* Date From */}
          <div className="w-full lg:w-40">
            <Input
              type="date"
              placeholder="From date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ dateFrom: e.target.value })}
            />
          </div>

          {/* Date To */}
          <div className="w-full lg:w-40">
            <Input
              type="date"
              placeholder="To date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ dateTo: e.target.value })}
            />
          </div>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              onClick={resetFilters}
              leftIcon={<X className="w-4 h-4" />}
              className="whitespace-nowrap"
            >
              Clear
            </Button>
          )}
        </div>

        {/* Filter Results Info */}
        {hasActiveFilters && (
          <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
            <Filter className="w-4 h-4" />
            <span>
              Showing {filteredExpenses.length} of {expenses.length} expenses
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
