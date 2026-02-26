import { Category, DashboardStats, Transaction } from "@/types/finance";
import * as SQLite from "expo-sqlite";

let db: SQLite.SQLiteDatabase | null = null;

export async function initDatabase() {
  try {
    db = await SQLite.openDatabaseAsync("keuangan.db");

    // Enable foreign keys
    await db.execAsync("PRAGMA foreign_keys = ON;");

    // Create tables
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        type TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        amount REAL NOT NULL,
        description TEXT,
        categoryId TEXT NOT NULL,
        type TEXT NOT NULL,
        date INTEGER NOT NULL,
        createdAt INTEGER NOT NULL,
        FOREIGN KEY(categoryId) REFERENCES categories(id)
      );

      CREATE TABLE IF NOT EXISTS budgets (
        id TEXT PRIMARY KEY,
        categoryId TEXT NOT NULL,
        "limit" REAL NOT NULL,
        spent REAL NOT NULL DEFAULT 0,
        month TEXT NOT NULL,
        FOREIGN KEY(categoryId) REFERENCES categories(id),
        UNIQUE(categoryId, month)
      );

      CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
      CREATE INDEX IF NOT EXISTS idx_transactions_categoryId ON transactions(categoryId);
      CREATE INDEX IF NOT EXISTS idx_budgets_month ON budgets(month);
    `);

    // Seed default categories if empty
    const categories = await db.getAllAsync<Category>(
      "SELECT * FROM categories",
    );

    if (categories.length === 0) {
      await seedDefaultCategories();
    }

    console.log("Database initialized successfully");
  } catch (error) {
    console.error("Error initializing database:", error);
    throw error;
  }
}

async function seedDefaultCategories() {
  if (!db) return;

  const defaultCategories = [
    // Income
    {
      id: "income-salary",
      name: "Gaji",
      icon: "💼",
      color: "#10B981",
      type: "income",
    },
    {
      id: "income-bonus",
      name: "Bonus",
      icon: "🎁",
      color: "#06B6D4",
      type: "income",
    },
    {
      id: "income-freelance",
      name: "Freelance",
      icon: "💻",
      color: "#3B82F6",
      type: "income",
    },
    {
      id: "income-investment",
      name: "Investasi",
      icon: "📈",
      color: "#8B5CF6",
      type: "income",
    },

    // Expense
    {
      id: "expense-food",
      name: "Makanan",
      icon: "🍔",
      color: "#F59E0B",
      type: "expense",
    },
    {
      id: "expense-transport",
      name: "Transportasi",
      icon: "🚗",
      color: "#EF4444",
      type: "expense",
    },
    {
      id: "expense-shopping",
      name: "Belanja",
      icon: "🛍️",
      color: "#EC4899",
      type: "expense",
    },
    {
      id: "expense-utilities",
      name: "Listrik/Air",
      icon: "💡",
      color: "#F97316",
      type: "expense",
    },
    {
      id: "expense-entertainment",
      name: "Hiburan",
      icon: "🎬",
      color: "#6366F1",
      type: "expense",
    },
    {
      id: "expense-health",
      name: "Kesehatan",
      icon: "⚕️",
      color: "#EF4444",
      type: "expense",
    },
    {
      id: "expense-other",
      name: "Lainnya",
      icon: "📌",
      color: "#6B7280",
      type: "expense",
    },
  ];

  for (const category of defaultCategories) {
    try {
      await db.runAsync(
        "INSERT OR REPLACE INTO categories (id, name, icon, color, type) VALUES (?, ?, ?, ?, ?)",
        [
          category.id,
          category.name,
          category.icon,
          category.color,
          category.type,
        ],
      );
    } catch (error) {
      console.log(`Error seeding category ${category.id}:`, error);
    }
  }
}

// Category Functions
export async function getCategories(type?: string): Promise<Category[]> {
  if (!db) return [];

  if (type) {
    return db.getAllAsync<Category>(
      "SELECT * FROM categories WHERE type = ? ORDER BY name",
      [type],
    );
  }

  return db.getAllAsync<Category>(
    "SELECT * FROM categories ORDER BY type, name",
  );
}

export async function addCategory(category: Category): Promise<void> {
  if (!db) return;

  await db.runAsync(
    "INSERT INTO categories (id, name, icon, color, type) VALUES (?, ?, ?, ?, ?)",
    [category.id, category.name, category.icon, category.color, category.type],
  );
}

export async function updateCategory(category: Category): Promise<void> {
  if (!db) return;

  await db.runAsync(
    "UPDATE categories SET name = ?, icon = ?, color = ? WHERE id = ?",
    [category.name, category.icon, category.color, category.id],
  );
}

export async function deleteCategory(id: string): Promise<void> {
  if (!db) return;

  // Check if category is used in transactions
  const used = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM transactions WHERE categoryId = ?",
    [id],
  );

  if (used && used.count > 0) {
    throw new Error("Kategori ini sedang digunakan dalam transaksi");
  }

  await db.runAsync("DELETE FROM categories WHERE id = ?", [id]);
}

// Transaction Functions
export async function addTransaction(transaction: Transaction): Promise<void> {
  if (!db) return;

  await db.runAsync(
    `INSERT INTO transactions (id, amount, description, categoryId, type, date, createdAt) 
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      transaction.id,
      transaction.amount,
      transaction.description,
      transaction.categoryId,
      transaction.type,
      transaction.date,
      transaction.createdAt,
    ],
  );
}

export async function getTransactions(limit: number = 100, offset: number = 0) {
  if (!db) return { transactions: [], total: 0 };

  const transactions = await db.getAllAsync<any>(
    `SELECT t.*, c.name as categoryName, c.icon, c.color 
     FROM transactions t 
     JOIN categories c ON t.categoryId = c.id 
     ORDER BY t.date DESC 
     LIMIT ? OFFSET ?`,
    [limit, offset],
  );

  const countResult = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM transactions",
  );

  return {
    transactions,
    total: countResult?.count || 0,
  };
}

export async function getTransactionsByMonth(month: string) {
  if (!db) return [];

  const startDate = new Date(month + "-01").getTime();
  const endDate = new Date(
    new Date(startDate).setMonth(new Date(startDate).getMonth() + 1),
  ).getTime();

  return db.getAllAsync<any>(
    `SELECT t.*, c.name as categoryName, c.icon, c.color 
     FROM transactions t 
     JOIN categories c ON t.categoryId = c.id 
     WHERE t.date >= ? AND t.date < ? 
     ORDER BY t.date DESC`,
    [startDate, endDate],
  );
}

export async function deleteTransaction(id: string): Promise<void> {
  if (!db) return;

  await db.runAsync("DELETE FROM transactions WHERE id = ?", [id]);
}

export async function updateTransaction(
  transaction: Transaction,
): Promise<void> {
  if (!db) return;

  await db.runAsync(
    `UPDATE transactions 
     SET amount = ?, description = ?, categoryId = ?, type = ?, date = ? 
     WHERE id = ?`,
    [
      transaction.amount,
      transaction.description,
      transaction.categoryId,
      transaction.type,
      transaction.date,
      transaction.id,
    ],
  );
}

// Dashboard Stats
export async function getDashboardStats(): Promise<DashboardStats> {
  if (!db) {
    return {
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      thisMonthIncome: 0,
      thisMonthExpense: 0,
    };
  }

  const now = new Date();
  const currentMonth =
    now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
  const monthStart = new Date(currentMonth + "-01").getTime();
  const monthEnd = new Date(
    new Date(monthStart).setMonth(new Date(monthStart).getMonth() + 1),
  ).getTime();

  const totalResult = await db.getFirstAsync<any>(
    `SELECT 
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as totalIncome,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as totalExpense
     FROM transactions`,
  );

  const monthResult = await db.getFirstAsync<any>(
    `SELECT 
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as thisMonthIncome,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as thisMonthExpense
     FROM transactions
     WHERE date >= ? AND date < ?`,
    [monthStart, monthEnd],
  );

  const totalIncome = totalResult?.totalIncome || 0;
  const totalExpense = totalResult?.totalExpense || 0;
  const thisMonthIncome = monthResult?.thisMonthIncome || 0;
  const thisMonthExpense = monthResult?.thisMonthExpense || 0;

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    thisMonthIncome,
    thisMonthExpense,
  };
}

export async function getExpensesByCategory(month: string) {
  if (!db) return [];

  const startDate = new Date(month + "-01").getTime();
  const endDate = new Date(
    new Date(startDate).setMonth(new Date(startDate).getMonth() + 1),
  ).getTime();

  return db.getAllAsync<any>(
    `SELECT 
      c.id, c.name, c.icon, c.color,
      SUM(t.amount) as total,
      COUNT(t.id) as count
     FROM transactions t
     JOIN categories c ON t.categoryId = c.id
     WHERE t.type = 'expense' AND t.date >= ? AND t.date < ?
     GROUP BY c.id
     ORDER BY total DESC`,
    [startDate, endDate],
  );
}

// Budget Functions
export async function setBudget(
  categoryId: string,
  limit: number,
  month: string,
): Promise<void> {
  if (!db) return;

  const existing = await db.getFirstAsync(
    "SELECT id FROM budgets WHERE categoryId = ? AND month = ?",
    [categoryId, month],
  );

  if (existing) {
    await db.runAsync(
      'UPDATE budgets SET "limit" = ? WHERE categoryId = ? AND month = ?',
      [limit, categoryId, month],
    );
  } else {
    const id = `budget_${Date.now()}_${Math.random()}`;
    await db.runAsync(
      'INSERT INTO budgets (id, categoryId, "limit", spent, month) VALUES (?, ?, ?, 0, ?)',
      [id, categoryId, limit, month],
    );
  }
}

export async function getBudgets(month: string) {
  if (!db) return [];

  return db.getAllAsync<any>(
    `SELECT b.*, c.name, c.icon, c.color
     FROM budgets b
     JOIN categories c ON b.categoryId = c.id
     WHERE b.month = ?
     ORDER BY c.name`,
    [month],
  );
}
