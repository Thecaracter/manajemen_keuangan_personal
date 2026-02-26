import { AnimatedCard } from "@/components/animated-card";
import { TransactionCard } from "@/components/ui/cards";
import { useFinance } from "@/contexts/finance";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function TransactionsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const {
    monthTransactions,
    currentMonth,
    getTransactionsByMonth,
    deleteTransaction,
    loading,
    setCurrentMonth,
  } = useFinance();
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">(
    "all",
  );
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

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
    getTransactionsByMonth(currentMonth);
  }, [currentMonth]);

  const filteredTransactions = monthTransactions.filter((t) => {
    const transactionDate = new Date(t.date);
    const isInRange =
      transactionDate >= startDate && transactionDate <= endDate;
    const matchesType = filterType === "all" || t.type === filterType;
    return isInRange && matchesType;
  });

  const handleDelete = (id: string) => {
    Alert.alert(
      "Hapus Transaksi",
      "Apakah Anda yakin ingin menghapus transaksi ini?",
      [
        { text: "Batal", onPress: () => {} },
        {
          text: "Hapus",
          onPress: async () => {
            await deleteTransaction(id);
          },
          style: "destructive",
        },
      ],
    );
  };

  const getPreviousMonth = () => {
    const [year, month] = currentMonth.split("-");
    const date = new Date(year + "-" + month + "-01");
    date.setMonth(date.getMonth() - 1);
    const newMonth =
      date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
    setCurrentMonth(newMonth);
  };

  const getNextMonth = () => {
    const [year, month] = currentMonth.split("-");
    const date = new Date(year + "-" + month + "-01");
    date.setMonth(date.getMonth() + 1);
    const newMonth =
      date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
    setCurrentMonth(newMonth);
  };

  const getMonthName = (monthStr: string) => {
    const [year, month] = monthStr.split("-");
    const date = new Date(year + "-" + month + "-01");
    return date.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  };

  const totalIncome = filteredTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[{ paddingTop: Math.max(insets.top, 10) }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={getPreviousMonth} activeOpacity={0.7}>
          <MaterialCommunityIcons
            name="chevron-left"
            size={28}
            color="#10B981"
          />
        </TouchableOpacity>
        <Text style={styles.monthText}>{getMonthName(currentMonth)}</Text>
        <TouchableOpacity onPress={getNextMonth} activeOpacity={0.7}>
          <MaterialCommunityIcons
            name="chevron-right"
            size={28}
            color="#10B981"
          />
        </TouchableOpacity>
      </View>

      {/* Summary */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryItem}>
          <MaterialCommunityIcons
            name="plus-circle"
            size={24}
            color="#10B981"
          />
          <Text style={styles.summaryLabel}>Pemasukan</Text>
          <Text style={styles.summaryAmount}>
            Rp{totalIncome.toLocaleString("id-ID")}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryItem}>
          <MaterialCommunityIcons
            name="minus-circle"
            size={24}
            color="#EF4444"
          />
          <Text style={styles.summaryLabel}>Pengeluaran</Text>
          <Text style={styles.summaryAmount}>
            Rp{totalExpense.toLocaleString("id-ID")}
          </Text>
        </View>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        {["all", "income", "expense"].map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.filterButton,
              filterType === type && styles.filterButtonActive,
            ]}
            onPress={() => setFilterType(type as any)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterButtonText,
                filterType === type && styles.filterButtonTextActive,
              ]}
            >
              {type === "all"
                ? "Semua"
                : type === "income"
                  ? "Pemasukan"
                  : "Pengeluaran"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Date Range Filter */}
      <View style={styles.dateRangeContainer}>
        <View style={styles.dateRange}>
          <TouchableOpacity
            style={styles.dateRangeButton}
            onPress={() => setShowStartPicker(true)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="calendar" size={20} color="#10B981" />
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
            <MaterialCommunityIcons name="calendar" size={20} color="#10B981" />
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

      {/* Transactions List */}
      {loading ? (
        <ActivityIndicator size="large" color="#10B981" style={styles.loader} />
      ) : filteredTransactions.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="inbox" size={48} color="#D1D5DB" />
          <Text style={styles.emptyText}>Tidak ada transaksi</Text>
        </View>
      ) : (
        filteredTransactions.map((transaction, index) => (
          <AnimatedCard key={transaction.id} delay={50 + index * 50}>
            <TouchableOpacity
              onLongPress={() => handleDelete(transaction.id)}
              delayLongPress={500}
              activeOpacity={1}
            >
              <TransactionCard
                icon={transaction.icon}
                title={transaction.categoryName}
                amount={transaction.amount}
                date={new Date(transaction.date).toLocaleDateString("id-ID")}
                type={transaction.type}
                color={transaction.color}
              />
            </TouchableOpacity>
          </AnimatedCard>
        ))
      )}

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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  monthText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
  },

  // Summary
  summaryContainer: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 16,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  summaryItem: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 12,
    color: "#9CA3AF",
    marginVertical: 6,
  },
  summaryAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1F2937",
  },
  divider: {
    width: 1,
    backgroundColor: "#E5E7EB",
  },

  // Filter
  filterContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#E5E7EB",
  },
  filterButtonActive: {
    backgroundColor: "#10B981",
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
  },
  filterButtonTextActive: {
    color: "#FFFFFF",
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
});
