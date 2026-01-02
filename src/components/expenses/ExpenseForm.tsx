'use client';

import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { DollarSign, Calendar, FileText } from 'lucide-react';
import { Button, Input, Select, Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { ExpenseFormData, EXPENSE_CATEGORIES, Expense } from '@/types/expense';
import { validateExpenseForm } from '@/lib/utils';
import { useExpenses } from '@/context/ExpenseContext';

interface ExpenseFormProps {
  expense?: Expense | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const categoryOptions = EXPENSE_CATEGORIES.map((cat) => ({
  value: cat,
  label: cat,
}));

export function ExpenseForm({ expense, onSuccess, onCancel }: ExpenseFormProps) {
  const { addExpense, updateExpense } = useExpenses();
  const isEditing = !!expense;

  const [formData, setFormData] = useState<ExpenseFormData>({
    amount: '',
    category: 'Food',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd'),
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Populate form when editing
  useEffect(() => {
    if (expense) {
      setFormData({
        amount: expense.amount.toString(),
        category: expense.category,
        description: expense.description,
        date: expense.date,
      });
    }
  }, [expense]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitSuccess(false);

    // Validate form
    const validationErrors = validateExpenseForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      if (isEditing && expense) {
        updateExpense(expense.id, formData);
      } else {
        addExpense(formData);
      }

      setSubmitSuccess(true);

      // Reset form if not editing
      if (!isEditing) {
        setFormData({
          amount: '',
          category: 'Food',
          description: '',
          date: format(new Date(), 'yyyy-MM-dd'),
        });
      }

      // Call success callback
      onSuccess?.();

      // Clear success message after delay
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 3000);
    } catch (error) {
      console.error('Error saving expense:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Expense' : 'Add New Expense'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount */}
          <Input
            label="Amount"
            name="amount"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={formData.amount}
            onChange={handleChange}
            error={errors.amount}
            leftIcon={<DollarSign className="w-4 h-4" />}
          />

          {/* Category */}
          <Select
            label="Category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            options={categoryOptions}
            error={errors.category}
          />

          {/* Description */}
          <Input
            label="Description"
            name="description"
            type="text"
            placeholder="What was this expense for?"
            value={formData.description}
            onChange={handleChange}
            error={errors.description}
            leftIcon={<FileText className="w-4 h-4" />}
          />

          {/* Date */}
          <Input
            label="Date"
            name="date"
            type="date"
            value={formData.date}
            onChange={handleChange}
            error={errors.date}
            max={format(new Date(), 'yyyy-MM-dd')}
            leftIcon={<Calendar className="w-4 h-4" />}
          />

          {/* Submit Button */}
          <div className="flex items-center gap-3 pt-2">
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="flex-1"
            >
              {isEditing ? 'Update Expense' : 'Add Expense'}
            </Button>
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
              >
                Cancel
              </Button>
            )}
          </div>

          {/* Success Message */}
          {submitSuccess && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-700">
                {isEditing
                  ? 'Expense updated successfully!'
                  : 'Expense added successfully!'}
              </p>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
