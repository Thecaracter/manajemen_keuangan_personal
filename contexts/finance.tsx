import * as db from "@/libs/database";
import { Category, DashboardStats, Transaction } from "@/types/finance";
import React, {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useReducer,
} from "react";

interface FinanceContextType {
  transactions: Transaction[];
  categories: Category[];
  stats: DashboardStats;
  loading: boolean;

  // Actions - Transactions
  addTransaction: (
    transaction: Omit<Transaction, "id" | "createdAt">,
  ) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  updateTransaction: (transaction: Transaction) => Promise<void>;
  getTransactionsByMonth: (month: string) => Promise<void>;
  getExpensesByCategory: (month: string) => Promise<Transaction[]>;

  // Actions - Categories
  addCategory: (category: Category) => Promise<void>;
  updateCategory: (category: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  // General
  refreshStats: () => Promise<void>;
  refreshTransactions: () => Promise<void>;
  setCurrentMonth: (month: string) => void;
  currentMonth: string;
  monthTransactions: any[];
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

type FinanceAction =
  | { type: "SET_TRANSACTIONS"; payload: Transaction[] }
  | { type: "SET_CATEGORIES"; payload: Category[] }
  | { type: "SET_STATS"; payload: DashboardStats }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_MONTH_TRANSACTIONS"; payload: any[] }
  | { type: "SET_CURRENT_MONTH"; payload: string };

interface FinanceState {
  transactions: Transaction[];
  categories: Category[];
  stats: DashboardStats;
  loading: boolean;
  monthTransactions: any[];
  currentMonth: string;
}

const initialState: FinanceState = {
  transactions: [],
  categories: [],
  stats: {
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    thisMonthIncome: 0,
    thisMonthExpense: 0,
  },
  loading: true,
  monthTransactions: [],
  currentMonth:
    new Date().getFullYear() +
    "-" +
    String(new Date().getMonth() + 1).padStart(2, "0"),
};

function financeReducer(
  state: FinanceState,
  action: FinanceAction,
): FinanceState {
  switch (action.type) {
    case "SET_TRANSACTIONS":
      return { ...state, transactions: action.payload };
    case "SET_CATEGORIES":
      return { ...state, categories: action.payload };
    case "SET_STATS":
      return { ...state, stats: action.payload };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_MONTH_TRANSACTIONS":
      return { ...state, monthTransactions: action.payload };
    case "SET_CURRENT_MONTH":
      return { ...state, currentMonth: action.payload };
    default:
      return state;
  }
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(financeReducer, initialState);

  // Initialize on mount
  useEffect(() => {
    const initialize = async () => {
      try {
        dispatch({ type: "SET_LOADING", payload: true });

        console.log("Starting database initialization...");

        // Initialize database
        await db.initDatabase();
        console.log("Database initialized");

        // Load categories
        const categories = await db.getCategories();
        console.log("Categories loaded:", categories.length);
        dispatch({ type: "SET_CATEGORIES", payload: categories });

        // Load transactions
        const { transactions } = await db.getTransactions(50);
        console.log("Transactions loaded:", transactions.length);
        dispatch({ type: "SET_TRANSACTIONS", payload: transactions });

        // Load stats
        const stats = await db.getDashboardStats();
        console.log("Stats loaded");
        dispatch({ type: "SET_STATS", payload: stats });

        // Load month transactions
        const currentMonth =
          new Date().getFullYear() +
          "-" +
          String(new Date().getMonth() + 1).padStart(2, "0");

        const monthTransactions = await db.getTransactionsByMonth(currentMonth);
        console.log("Month transactions loaded:", monthTransactions.length);
        dispatch({
          type: "SET_MONTH_TRANSACTIONS",
          payload: monthTransactions,
        });

        dispatch({ type: "SET_LOADING", payload: false });
      } catch (error) {
        console.error("Error initializing finance context:", error);
        dispatch({ type: "SET_LOADING", payload: false });
      }
    };

    initialize();
  }, []);

  const addTransaction = async (
    transaction: Omit<Transaction, "id" | "createdAt">,
  ) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: `txn_${Date.now()}_${Math.random()}`,
      createdAt: Date.now(),
    };

    await db.addTransaction(newTransaction);
    await refreshStats();
    await refreshTransactions();
    await getTransactionsByMonth(state.currentMonth);
  };

  const deleteTransaction = async (id: string) => {
    await db.deleteTransaction(id);
    await refreshStats();
    await refreshTransactions();
    await getTransactionsByMonth(state.currentMonth);
  };

  const updateTransaction = async (transaction: Transaction) => {
    await db.updateTransaction(transaction);
    await refreshStats();
    await refreshTransactions();
    await getTransactionsByMonth(state.currentMonth);
  };

  const getTransactionsByMonth = async (month: string) => {
    const transactions = await db.getTransactionsByMonth(month);
    dispatch({ type: "SET_MONTH_TRANSACTIONS", payload: transactions });
  };

  const getExpensesByCategory = async (month: string) => {
    const expenses = await db.getExpensesByCategory(month);
    return expenses;
  };

  const addCategory = async (category: Category) => {
    await db.addCategory(category);
    const categories = await db.getCategories();
    dispatch({ type: "SET_CATEGORIES", payload: categories });
  };

  const updateCategory = async (category: Category) => {
    await db.updateCategory(category);
    const categories = await db.getCategories();
    dispatch({ type: "SET_CATEGORIES", payload: categories });
  };

  const deleteCategory = async (id: string) => {
    await db.deleteCategory(id);
    const categories = await db.getCategories();
    dispatch({ type: "SET_CATEGORIES", payload: categories });
  };

  const refreshStats = async () => {
    const stats = await db.getDashboardStats();
    dispatch({ type: "SET_STATS", payload: stats });
  };

  const refreshTransactions = async () => {
    const { transactions } = await db.getTransactions(50);
    dispatch({ type: "SET_TRANSACTIONS", payload: transactions });
  };

  const setCurrentMonth = (month: string) => {
    dispatch({ type: "SET_CURRENT_MONTH", payload: month });
  };

  const value: FinanceContextType = {
    ...state,
    addTransaction,
    deleteTransaction,
    updateTransaction,
    getTransactionsByMonth,
    getExpensesByCategory,
    addCategory,
    updateCategory,
    deleteCategory,
    refreshStats,
    refreshTransactions,
    setCurrentMonth,
  };

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error("useFinance must be used within FinanceProvider");
  }
  return context;
}
