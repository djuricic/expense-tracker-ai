'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Expense, ExpenseFormData, ExpenseFilters, ExpenseSummary } from '@/types/expense';
import { getStoredExpenses, setStoredExpenses } from '@/lib/storage';
import { calculateExpenseSummary } from '@/lib/utils';
import { parseISO, isWithinInterval } from 'date-fns';

interface ExpenseContextType {
  expenses: Expense[];
  filteredExpenses: Expense[];
  filters: ExpenseFilters;
  summary: ExpenseSummary;
  isLoading: boolean;
  addExpense: (data: ExpenseFormData) => void;
  updateExpense: (id: string, data: ExpenseFormData) => void;
  deleteExpense: (id: string) => void;
  setFilters: (filters: Partial<ExpenseFilters>) => void;
  resetFilters: () => void;
  getExpenseById: (id: string) => Expense | undefined;
}

const defaultFilters: ExpenseFilters = {
  search: '',
  category: 'All',
  dateFrom: '',
  dateTo: '',
};

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filters, setFiltersState] = useState<ExpenseFilters>(defaultFilters);
  const [isLoading, setIsLoading] = useState(true);

  // Load expenses from localStorage on mount
  useEffect(() => {
    const stored = getStoredExpenses();
    setExpenses(stored);
    setIsLoading(false);
  }, []);

  // Save expenses to localStorage whenever they change
  useEffect(() => {
    if (!isLoading) {
      setStoredExpenses(expenses);
    }
  }, [expenses, isLoading]);

  const addExpense = useCallback((data: ExpenseFormData) => {
    const now = new Date().toISOString();
    const newExpense: Expense = {
      id: uuidv4(),
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description.trim(),
      date: data.date,
      createdAt: now,
      updatedAt: now,
    };
    setExpenses((prev) => [newExpense, ...prev]);
  }, []);

  const updateExpense = useCallback((id: string, data: ExpenseFormData) => {
    setExpenses((prev) =>
      prev.map((expense) =>
        expense.id === id
          ? {
              ...expense,
              amount: parseFloat(data.amount),
              category: data.category,
              description: data.description.trim(),
              date: data.date,
              updatedAt: new Date().toISOString(),
            }
          : expense
      )
    );
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
  }, []);

  const setFilters = useCallback((newFilters: Partial<ExpenseFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState(defaultFilters);
  }, []);

  const getExpenseById = useCallback(
    (id: string) => {
      return expenses.find((expense) => expense.id === id);
    },
    [expenses]
  );

  // Apply filters to expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesSearch =
          expense.description.toLowerCase().includes(searchLower) ||
          expense.category.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }

      // Category filter
      if (filters.category !== 'All' && expense.category !== filters.category) {
        return false;
      }

      // Date range filter
      if (filters.dateFrom || filters.dateTo) {
        const expenseDate = parseISO(expense.date);
        if (filters.dateFrom && filters.dateTo) {
          const start = parseISO(filters.dateFrom);
          const end = parseISO(filters.dateTo);
          if (!isWithinInterval(expenseDate, { start, end })) {
            return false;
          }
        } else if (filters.dateFrom) {
          const start = parseISO(filters.dateFrom);
          if (expenseDate < start) return false;
        } else if (filters.dateTo) {
          const end = parseISO(filters.dateTo);
          if (expenseDate > end) return false;
        }
      }

      return true;
    });
  }, [expenses, filters]);

  // Calculate summary
  const summary = useMemo(() => {
    return calculateExpenseSummary(expenses);
  }, [expenses]);

  const value = useMemo(
    () => ({
      expenses,
      filteredExpenses,
      filters,
      summary,
      isLoading,
      addExpense,
      updateExpense,
      deleteExpense,
      setFilters,
      resetFilters,
      getExpenseById,
    }),
    [
      expenses,
      filteredExpenses,
      filters,
      summary,
      isLoading,
      addExpense,
      updateExpense,
      deleteExpense,
      setFilters,
      resetFilters,
      getExpenseById,
    ]
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (context === undefined) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
}
