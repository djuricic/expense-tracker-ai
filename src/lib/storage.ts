import { Expense } from '@/types/expense';

const STORAGE_KEY = 'expense-tracker-data';

export function getStoredExpenses(): Expense[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return [];
    }
    return JSON.parse(data) as Expense[];
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
}

export function setStoredExpenses(expenses: Expense[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (error) {
    console.error('Error writing to localStorage:', error);
  }
}

export function clearStoredExpenses(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing localStorage:', error);
  }
}
