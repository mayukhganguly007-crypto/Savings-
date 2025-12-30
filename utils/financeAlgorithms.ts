
import { Expense, Budget, Category } from "../types";

export const calculateCategoryTotals = (expenses: Expense[]) => {
  return expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<Category, number>);
};

export const getBudgetHealth = (expenses: Expense[], budgets: Budget[]) => {
  const totals = calculateCategoryTotals(expenses);
  return budgets.map(b => ({
    category: b.category,
    spent: totals[b.category] || 0,
    limit: b.limit,
    percent: Math.min(((totals[b.category] || 0) / b.limit) * 100, 100)
  }));
};

export const suggestSavingsAllocation = (income: number, expenses: Expense[]) => {
  const totalSpent = expenses.reduce((a, b) => a + b.amount, 0);
  const remaining = income - totalSpent;
  
  // 50/30/20 Rule Algorithm
  const needs = income * 0.5;
  const wants = income * 0.3;
  const savings = income * 0.2;
  
  return {
    needs,
    wants,
    savings,
    currentSurplus: remaining
  };
};
