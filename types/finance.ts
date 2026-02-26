// Types untuk aplikasi keuangan

export type TransactionType = "income" | "expense";
export type CategoryType = "income" | "expense";

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: CategoryType;
}

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  categoryId: string;
  type: TransactionType;
  date: number; // timestamp
  createdAt: number;
}

export interface BudgetItem {
  id: string;
  categoryId: string;
  limit: number;
  spent: number;
  month: string; // YYYY-MM
}

export interface DashboardStats {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  thisMonthIncome: number;
  thisMonthExpense: number;
}

export interface TransactionWithCategory extends Transaction {
  category: Category;
}
