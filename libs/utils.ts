// Formatting utilities

export const formatCurrency = (value: number): string => {
  return `Rp${value.toLocaleString("id-ID")}`;
};

export const formatDate = (
  date: Date,
  format: "short" | "long" = "short",
): string => {
  if (format === "short") {
    return date.toLocaleDateString("id-ID", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  }
  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const formatMonthYear = (date: Date): string => {
  return date.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
};

export const getCurrentMonthString = (): string => {
  const now = new Date();
  return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
};

export const getMonthFromString = (monthStr: string): string => {
  const [year, month] = monthStr.split("-");
  const date = new Date(year + "-" + month + "-01");
  return date.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
};

// Date utilities
export const getDaysBetween = (date1: Date, date2: Date): number => {
  const diffTime = Math.abs(date2.getTime() - date1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const getWeekOfMonth = (date: Date): number => {
  const month = date.getMonth();
  const firstDay = new Date(date.getFullYear(), month, 1);
  const day = date.getDate();
  return Math.ceil((firstDay.getDay() + day) / 7);
};

export const getLastDayOfMonth = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
};

export const getFirstDayOfMonth = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth(), 1);
};
