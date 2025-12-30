
export type Category = 'Food' | 'Transport' | 'Entertainment' | 'Utilities' | 'Shopping' | 'Health' | 'Other';

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string;
  isAutomated?: boolean;
}

export interface Budget {
  category: Category;
  limit: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline: string;
}

export interface FinancialProfile {
  monthlyIncome: number;
  expenses: Expense[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
}
