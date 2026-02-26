import { AnimatedBar } from "@/components/animated-bar";
import { AnimatedCard } from "@/components/animated-card";
import { LineChart } from "@/components/line-chart";
import { CategoryItem } from "@/components/ui/cards";
import { useFinance } from "@/contexts/finance";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useEffect, useState } from "react";
import {
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function ReportsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const {
    currentMonth,
    monthTransactions,
    getExpensesByCategory,
    loading,
    setCurrentMonth,
  } = useFinance();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [reportType, setReportType] = useState<"monthly" | "range">("monthly");

  const handleStartDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowStartPicker(false);
    }
    if (selectedDate) {
      setStartDate(selectedDate);
    }
  };

  const handleEndDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowEndPicker(false);
    }
    if (selectedDate) {
      setEndDate(selectedDate);
    }
  };

  useEffect(() => {
    const loadExpenses = async () => {
      const expenseData = await getExpensesByCategory(selectedMonth);
      setExpenses(expenseData);
    };
    loadExpenses();
  }, [selectedMonth]);

  // Get transactions for current range
  const getFilteredTransactions = () => {
    return monthTransactions.filter((t) => {
      const transactionDate = new Date(t.date);
      if (reportType === "monthly") {
        return (
          transactionDate.getFullYear().toString() +
            "-" +
            String(transactionDate.getMonth() + 1).padStart(2, "0") ===
          selectedMonth
        );
      } else {
        return transactionDate >= startDate && transactionDate <= endDate;
      }
    });
  };

  const filteredTransactions = getFilteredTransactions();

  const totalIncome = filteredTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = filteredTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  // Count income by category
  const getIncomeByCategory = () => {
    const incomeMap: any = {};
    filteredTransactions
      .filter((t) => t.type === "income")
      .forEach((t) => {
        if (!incomeMap[t.categoryId]) {
          incomeMap[t.categoryId] = {
            id: t.categoryId,
            name: t.categoryName,
            icon: t.icon,
            color: t.color,
            total: 0,
          };
        }
        incomeMap[t.categoryId].total += t.amount;
      });
    return Object.values(incomeMap);
  };

  const incomeByCategory = getIncomeByCategory();

  // Get chart data grouped by date
  const getChartData = () => {
    const dateMap: any = {};
    filteredTransactions.forEach((t) => {
      const date = new Date(t.date);
      const dateStr = `${date.getDate()}/${date.getMonth() + 1}`;
      const dateObj = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
      );

      if (!dateMap[dateStr]) {
        dateMap[dateStr] = {
          date: dateStr,
          income: 0,
          expense: 0,
          timestamp: dateObj.getTime(),
        };
      }

      if (t.type === "income") {
        dateMap[dateStr].income += t.amount;
      } else {
        dateMap[dateStr].expense += t.amount;
      }
    });

    return Object.values(dateMap)
      .sort((a: any, b: any) => a.timestamp - b.timestamp)
      .slice(-7)
      .map(({ timestamp, ...rest }: any) => rest); // Remove timestamp before returning
  };

  const chartData = getChartData();

  const getPreviousMonth = () => {
    const [year, month] = selectedMonth.split("-");
    const date = new Date(year + "-" + month + "-01");
    date.setMonth(date.getMonth() - 1);
    const newMonth =
      date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
    setSelectedMonth(newMonth);
  };

  const getNextMonth = () => {
    const [year, month] = selectedMonth.split("-");
    const date = new Date(year + "-" + month + "-01");
    date.setMonth(date.getMonth() + 1);
    const newMonth =
      date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
    setSelectedMonth(newMonth);
  };

  const getMonthName = (monthStr: string) => {
    const [year, month] = monthStr.split("-");
    const date = new Date(year + "-" + month + "-01");
    return date.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[{ paddingTop: Math.max(insets.top, 10) }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Laporan Keuangan</Text>
        <Text style={styles.subtitle}>
          Analisis pengeluaran & pemasukan Anda
        </Text>
      </View>

      {/* Report Type Selector */}
      <View style={styles.reportTypeContainer}>
        <TouchableOpacity
          style={[
            styles.reportTypeButton,
            reportType === "monthly" && styles.reportTypeButtonActive,
          ]}
          onPress={() => setReportType("monthly")}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.reportTypeText,
              reportType === "monthly" && styles.reportTypeTextActive,
            ]}
          >
            Bulanan
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.reportTypeButton,
            reportType === "range" && styles.reportTypeButtonActive,
          ]}
          onPress={() => setReportType("range")}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.reportTypeText,
              reportType === "range" && styles.reportTypeTextActive,
            ]}
          >
            Range Custom
          </Text>
        </TouchableOpacity>
      </View>

      {/* Report Content */}
      {reportType === "monthly" ? (
        <>
          {/* Month Selector */}
          <View style={styles.monthSelector}>
            <TouchableOpacity onPress={getPreviousMonth} activeOpacity={0.7}>
              <MaterialCommunityIcons
                name="chevron-left"
                size={28}
                color="#10B981"
              />
            </TouchableOpacity>
            <Text style={styles.monthText}>{getMonthName(selectedMonth)}</Text>
            <TouchableOpacity onPress={getNextMonth} activeOpacity={0.7}>
              <MaterialCommunityIcons
                name="chevron-right"
                size={28}
                color="#10B981"
              />
            </TouchableOpacity>
          </View>

          {/* Total Cards Row */}
          <View style={styles.totalCardsRow}>
            <View style={[styles.totalCard, { borderLeftColor: "#10B981" }]}>
              <View style={styles.totalCardContent}>
                <Text style={styles.totalLabel}>Total Pemasukan</Text>
                <Text style={[styles.totalAmount, { color: "#10B981" }]}>
                  Rp{totalIncome.toLocaleString("id-ID")}
                </Text>
              </View>
              <View style={styles.totalIcon}>
                <MaterialCommunityIcons
                  name="trending-up"
                  size={40}
                  color="#10B981"
                />
              </View>
            </View>
            <View style={[styles.totalCard, { borderLeftColor: "#EF4444" }]}>
              <View style={styles.totalCardContent}>
                <Text style={styles.totalLabel}>Total Pengeluaran</Text>
                <Text style={[styles.totalAmount, { color: "#EF4444" }]}>
                  Rp{totalExpenses.toLocaleString("id-ID")}
                </Text>
              </View>
              <View style={styles.totalIcon}>
                <MaterialCommunityIcons
                  name="trending-down"
                  size={40}
                  color="#EF4444"
                />
              </View>
            </View>
          </View>
        </>
      ) : (
        <>
          {/* Date Range Filter */}
          <View style={styles.dateRangeContainer}>
            <View style={styles.dateRange}>
              <TouchableOpacity
                style={styles.dateRangeButton}
                onPress={() => setShowStartPicker(true)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name="calendar"
                  size={20}
                  color="#10B981"
                />
                <Text style={styles.dateRangeText}>
                  {startDate.toLocaleDateString("id-ID")}
                </Text>
              </TouchableOpacity>
              <View style={styles.dateRangeDivider} />
              <TouchableOpacity
                style={styles.dateRangeButton}
                onPress={() => setShowEndPicker(true)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name="calendar"
                  size={20}
                  color="#10B981"
                />
                <Text style={styles.dateRangeText}>
                  {endDate.toLocaleDateString("id-ID")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {showStartPicker && (
            <DateTimePicker
              value={startDate}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={handleStartDateChange}
            />
          )}

          {showEndPicker && (
            <DateTimePicker
              value={endDate}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={handleEndDateChange}
            />
          )}

          {/* Total Cards Row for Range */}
          <View style={styles.totalCardsRow}>
            <View style={[styles.totalCard, { borderLeftColor: "#10B981" }]}>
              <View style={styles.totalCardContent}>
                <Text style={styles.totalLabel}>Total Pemasukan</Text>
                <Text style={[styles.totalAmount, { color: "#10B981" }]}>
                  Rp{totalIncome.toLocaleString("id-ID")}
                </Text>
              </View>
              <View style={styles.totalIcon}>
                <MaterialCommunityIcons
                  name="plus-circle"
                  size={40}
                  color="#10B981"
                />
              </View>
            </View>
            <View style={[styles.totalCard, { borderLeftColor: "#EF4444" }]}>
              <View style={styles.totalCardContent}>
                <Text style={styles.totalLabel}>Total Pengeluaran</Text>
                <Text style={[styles.totalAmount, { color: "#EF4444" }]}>
                  Rp{totalExpenses.toLocaleString("id-ID")}
                </Text>
              </View>
              <View style={styles.totalIcon}>
                <MaterialCommunityIcons
                  name="minus-circle"
                  size={40}
                  color="#EF4444"
                />
              </View>
            </View>
          </View>
        </>
      )}

      {/* Line Chart - Trend */}
      {chartData.length > 0 && (
        <View style={styles.chartContainer}>
          <View style={styles.chartTitleContainer}>
            <MaterialCommunityIcons
              name="chart-line"
              size={20}
              color="#3B82F6"
            />
            <Text style={styles.chartTitle}>Tren Transaksi</Text>
          </View>
          <View style={styles.lineChartWrapper}>
            <LineChart data={chartData as any} width={320} height={200} />
          </View>
        </View>
      )}

      {/* Chart Visualization - Pengeluaran */}
      <View style={styles.chartContainer}>
        <View style={styles.chartTitleContainer}>
          <MaterialCommunityIcons
            name="wallet-outline"
            size={20}
            color="#EF4444"
          />
          <Text style={styles.chartTitle}>Distribusi Pengeluaran</Text>
        </View>
        <View style={styles.pieChart}>
          {filteredTransactions.filter((t) => t.type === "expense").length >
          0 ? (
            <View style={styles.pieChartContent}>
              {filteredTransactions
                .filter((t) => t.type === "expense")
                .reduce((acc: any, t) => {
                  const existing = acc.find(
                    (c: any) => c.categoryId === t.categoryId,
                  );
                  if (existing) {
                    existing.amount += t.amount;
                  } else {
                    acc.push({
                      categoryId: t.categoryId,
                      categoryName: t.categoryName,
                      icon: t.icon,
                      amount: t.amount,
                    });
                  }
                  return acc;
                }, [])
                .sort((a: any, b: any) => b.amount - a.amount)
                .slice(0, 5)
                .map((expense: any, index: number) => {
                  const percentage = (expense.amount / totalExpenses) * 100;
                  const colors = [
                    "#EF4444",
                    "#F97316",
                    "#FBBF24",
                    "#34D399",
                    "#3B82F6",
                  ];
                  return (
                    <View key={expense.categoryId} style={styles.pieSlice}>
                      <AnimatedBar
                        width={percentage}
                        height={12}
                        backgroundColor={colors[index % colors.length]}
                        borderRadius={6}
                        delay={index * 100}
                        duration={600}
                      />
                      <Text style={styles.pieSliceLabel}>
                        {expense.icon} {percentage.toFixed(0)}%
                      </Text>
                    </View>
                  );
                })}
            </View>
          ) : (
            <View style={styles.emptyChartState}>
              <MaterialCommunityIcons
                name="chart-box"
                size={48}
                color="#D1D5DB"
              />
              <Text style={styles.emptyChartText}>Belum ada pengeluaran</Text>
            </View>
          )}
        </View>
      </View>

      {/* Chart Visualization - Pemasukan */}
      <View style={styles.chartContainer}>
        <View style={styles.chartTitleContainer}>
          <MaterialCommunityIcons name="cash-plus" size={20} color="#10B981" />
          <Text style={styles.chartTitle}>Distribusi Pemasukan</Text>
        </View>
        <View style={styles.pieChart}>
          {incomeByCategory.length > 0 ? (
            <View style={styles.pieChartContent}>
              {incomeByCategory
                .sort((a: any, b: any) => b.total - a.total)
                .slice(0, 5)
                .map((income: any, index: number) => {
                  const percentage = (income.total / totalIncome) * 100;
                  const colors = [
                    "#10B981",
                    "#06B6D4",
                    "#8B5CF6",
                    "#EC4899",
                    "#F59E0B",
                  ];
                  return (
                    <View key={income.id} style={styles.pieSlice}>
                      <AnimatedBar
                        width={percentage}
                        height={12}
                        backgroundColor={colors[index % colors.length]}
                        borderRadius={6}
                        delay={index * 100}
                        duration={600}
                      />
                      <Text style={styles.pieSliceLabel}>
                        {income.icon} {percentage.toFixed(0)}%
                      </Text>
                    </View>
                  );
                })}
            </View>
          ) : (
            <View style={styles.emptyChartState}>
              <MaterialCommunityIcons
                name="chart-box"
                size={48}
                color="#D1D5DB"
              />
              <Text style={styles.emptyChartText}>Belum ada pemasukan</Text>
            </View>
          )}
        </View>
      </View>

      {/* Categories List - Pengeluaran */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📌 Rincian Pengeluaran</Text>

        {filteredTransactions.filter((t) => t.type === "expense").length ===
        0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="inbox" size={48} color="#D1D5DB" />
            <Text style={styles.emptyText}>Belum ada pengeluaran</Text>
          </View>
        ) : (
          filteredTransactions
            .filter((t) => t.type === "expense")
            .reduce((acc: any, t) => {
              const existing = acc.find(
                (c: any) => c.categoryId === t.categoryId,
              );
              if (existing) {
                existing.amount += t.amount;
              } else {
                acc.push({
                  id: t.categoryId,
                  categoryId: t.categoryId,
                  icon: t.icon,
                  name: t.categoryName,
                  color: t.color,
                  amount: t.amount,
                });
              }
              return acc;
            }, [])
            .sort((a: any, b: any) => b.amount - a.amount)
            .map((expense: any, index: number) => (
              <AnimatedCard key={expense.id} delay={index * 50}>
                <CategoryItem
                  icon={expense.icon}
                  name={expense.name}
                  amount={expense.amount}
                  percentage={Math.round(
                    (expense.amount / totalExpenses) * 100,
                  )}
                  color={expense.color}
                />
              </AnimatedCard>
            ))
        )}
      </View>

      {/* Categories List - Pemasukan */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📌 Rincian Pemasukan</Text>

        {incomeByCategory.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="inbox" size={48} color="#D1D5DB" />
            <Text style={styles.emptyText}>Belum ada pemasukan</Text>
          </View>
        ) : (
          incomeByCategory
            .sort((a: any, b: any) => b.total - a.total)
            .map((income: any, index: number) => (
              <AnimatedCard key={income.id} delay={index * 50}>
                <CategoryItem
                  icon={income.icon}
                  name={income.name}
                  amount={income.total}
                  percentage={Math.round((income.total / totalIncome) * 100)}
                  color={income.color}
                />
              </AnimatedCard>
            ))
        )}
      </View>

      {/* Bottom Spacing */}
      <View style={styles.spacing} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#9CA3AF",
  },

  // Report Type Selector
  reportTypeContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginVertical: 12,
    gap: 8,
  },
  reportTypeButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    alignItems: "center",
  },
  reportTypeButtonActive: {
    backgroundColor: "#10B981",
    borderColor: "#10B981",
  },
  reportTypeText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  reportTypeTextActive: {
    color: "#FFFFFF",
  },

  // Month Selector
  monthSelector: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginVertical: 12,
  },
  monthText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
  },

  // Total Card
  totalCard: {
    flex: 1,
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderLeftWidth: 5,
  },
  totalCardContent: {
    flex: 1,
  },
  totalLabel: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 8,
  },
  totalAmount: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#EF4444",
  },
  totalIcon: {
    opacity: 0.1,
  },

  // Total Cards Row
  totalCardsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginVertical: 12,
    gap: 12,
  },

  // Date Range
  dateRangeContainer: {
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  dateRange: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  dateRangeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 8,
  },
  dateRangeText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1F2937",
  },
  dateRangeDivider: {
    width: 1,
    backgroundColor: "#E5E7EB",
  },

  // Chart
  chartContainer: {
    marginVertical: 12,
    paddingHorizontal: 16,
  },
  chartTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1F2937",
  },
  lineChartWrapper: {
    alignItems: "center",
    paddingVertical: 8,
  },
  pieChart: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  pieChartContent: {
    gap: 8,
  },
  pieSlice: {
    marginBottom: 12,
  },
  pieSliceColor: {
    height: 12,
    borderRadius: 6,
    marginBottom: 4,
  },
  pieSliceLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1F2937",
  },
  emptyChartState: {
    height: 150,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyChartText: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 8,
  },
  chartPlaceholderText: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 12,
  },

  // Section
  section: {
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1F2937",
    paddingHorizontal: 16,
    marginBottom: 12,
  },

  // Empty State
  emptyState: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#9CA3AF",
    marginTop: 12,
  },

  loader: {
    marginVertical: 20,
  },

  spacing: {
    height: 100,
  },
});
