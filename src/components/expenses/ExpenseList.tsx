'use client';

import React, { useState } from 'react';
import {
  Trash2,
  Edit2,
  Receipt,
  Car,
  Film,
  ShoppingBag,
  FileText,
  MoreHorizontal,
  Utensils,
} from 'lucide-react';
import { Button, Card, CardHeader, CardTitle, CardContent, Modal, EmptyState, Loading } from '@/components/ui';
import { ExpenseForm } from './ExpenseForm';
import { ExpenseFilters } from './ExpenseFilters';
import { Expense, ExpenseCategory, CATEGORY_COLORS } from '@/types/expense';
import { formatCurrency, formatDate, downloadCSV } from '@/lib/utils';
import { useExpenses } from '@/context/ExpenseContext';
import { Download } from 'lucide-react';

const categoryIcons: Record<ExpenseCategory, React.ReactNode> = {
  Food: <Utensils className="w-4 h-4" />,
  Transportation: <Car className="w-4 h-4" />,
  Entertainment: <Film className="w-4 h-4" />,
  Shopping: <ShoppingBag className="w-4 h-4" />,
  Bills: <FileText className="w-4 h-4" />,
  Other: <MoreHorizontal className="w-4 h-4" />,
};

interface ExpenseItemProps {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

function ExpenseItem({ expense, onEdit, onDelete }: ExpenseItemProps) {
  return (
    <div className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors rounded-lg group">
      {/* Category Icon */}
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${CATEGORY_COLORS[expense.category]}20` }}
      >
        <span style={{ color: CATEGORY_COLORS[expense.category] }}>
          {categoryIcons[expense.category]}
        </span>
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 truncate">{expense.description}</p>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span
            className="px-2 py-0.5 rounded-full text-xs font-medium"
            style={{
              backgroundColor: `${CATEGORY_COLORS[expense.category]}20`,
              color: CATEGORY_COLORS[expense.category],
            }}
          >
            {expense.category}
          </span>
          <span>•</span>
          <span>{formatDate(expense.date)}</span>
        </div>
      </div>

      {/* Amount */}
      <div className="text-right">
        <p className="font-semibold text-gray-900">{formatCurrency(expense.amount)}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(expense)}
          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          aria-label="Edit expense"
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(expense)}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          aria-label="Delete expense"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function ExpenseList() {
  const { filteredExpenses, expenses, isLoading, deleteExpense } = useExpenses();
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
  };

  const handleDelete = (expense: Expense) => {
    setDeletingExpense(expense);
  };

  const confirmDelete = () => {
    if (deletingExpense) {
      deleteExpense(deletingExpense.id);
      setDeletingExpense(null);
    }
  };

  const handleExport = () => {
    downloadCSV(filteredExpenses);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <Loading text="Loading expenses..." />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {/* Filters */}
      <ExpenseFilters />

      {/* Expense List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Expenses</CardTitle>
          {filteredExpenses.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              leftIcon={<Download className="w-4 h-4" />}
            >
              Export CSV
            </Button>
          )}
        </CardHeader>
        <CardContent className="p-0">
          {filteredExpenses.length === 0 ? (
            <EmptyState
              icon={<Receipt className="w-12 h-12" />}
              title={expenses.length === 0 ? 'No expenses yet' : 'No matching expenses'}
              description={
                expenses.length === 0
                  ? 'Start tracking your expenses by adding your first one.'
                  : 'Try adjusting your filters to find what you\'re looking for.'
              }
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredExpenses.map((expense) => (
                <ExpenseItem
                  key={expense.id}
                  expense={expense}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingExpense}
        onClose={() => setEditingExpense(null)}
        title="Edit Expense"
        size="md"
      >
        <ExpenseForm
          expense={editingExpense}
          onSuccess={() => setEditingExpense(null)}
          onCancel={() => setEditingExpense(null)}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deletingExpense}
        onClose={() => setDeletingExpense(null)}
        title="Delete Expense"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to delete this expense?
          </p>
          {deletingExpense && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="font-medium text-gray-900">{deletingExpense.description}</p>
              <p className="text-sm text-gray-500">
                {formatCurrency(deletingExpense.amount)} • {formatDate(deletingExpense.date)}
              </p>
            </div>
          )}
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setDeletingExpense(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
