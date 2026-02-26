import { AnimatedCard } from "@/components/animated-card";
import { StatsCard, TransactionCard } from "@/components/ui/cards";
import { useFinance } from "@/contexts/finance";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function DashboardScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const {
    stats,
    monthTransactions,
    currentMonth,
    getTransactionsByMonth,
    loading,
  } = useFinance();

  const [timeoutLoading, setTimeoutLoading] = useState(false);

  useEffect(() => {
    const today = new Date();
    const month =
      today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0");
    getTransactionsByMonth(month);

    // Safety timeout: if still loading after 5 seconds, something went wrong
    const timer = setTimeout(() => {
      if (loading) {
        console.warn("Dashboard loading took too long");
        setTimeoutLoading(true);
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, [loading]);

  const formatCurrency = (value: number) => {
    return `Rp${value.toLocaleString("id-ID")}`;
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
        <View>
          <Text style={styles.greeting}>Selamat Datang!</Text>
          <Text style={styles.date}>
            {new Date().toLocaleDateString("id-ID")}
          </Text>
        </View>
        <TouchableOpacity style={styles.settingsBtn} activeOpacity={0.7}>
          <MaterialCommunityIcons name="cog" size={24} color="#10B981" />
        </TouchableOpacity>
      </View>

      {/* Balance Card */}
      <AnimatedCard delay={100}>
        <View style={styles.balanceCardWrapper}>
          <View style={styles.balanceCard}>
            <View>
              <Text style={styles.balanceLabel}>Total Saldo</Text>
              <Text style={styles.balanceAmount}>
                {formatCurrency(stats.balance)}
              </Text>
            </View>
            <View style={styles.balanceIcon}>
              <MaterialCommunityIcons name="wallet" size={40} color="#10B981" />
            </View>
          </View>
        </View>
      </AnimatedCard>

      {/* Stats Row */}
      <AnimatedCard delay={200}>
        <View style={styles.statsRow}>
          <StatsCard
            title="Pemasukan Bulan Ini"
            value={stats.thisMonthIncome}
            color="#10B981"
            icon={
              <MaterialCommunityIcons
                name="arrow-down"
                size={20}
                color="#10B981"
              />
            }
            style={{ flex: 1, marginRight: 8 }}
          />
          <StatsCard
            title="Pengeluaran Bulan Ini"
            value={stats.thisMonthExpense}
            color="#EF4444"
            icon={
              <MaterialCommunityIcons
                name="arrow-up"
                size={20}
                color="#EF4444"
              />
            }
            style={{ flex: 1, marginLeft: 8 }}
          />
        </View>
      </AnimatedCard>

      {/* Recent Transactions */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Transaksi Terakhir ({getMonthName(currentMonth)})
          </Text>
          <TouchableOpacity
            onPress={() => navigation?.navigate("transactions")}
            activeOpacity={0.7}
          >
            <Text style={styles.seeAll}>Lihat Semua</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#10B981"
            style={styles.loader}
          />
        ) : monthTransactions.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="inbox" size={48} color="#D1D5DB" />
            <Text style={styles.emptyText}>Belum ada transaksi</Text>
          </View>
        ) : (
          monthTransactions.slice(0, 5).map((transaction, index) => (
            <AnimatedCard key={transaction.id} delay={300 + index * 100}>
              <TransactionCard
                icon={transaction.icon}
                title={transaction.categoryName}
                amount={transaction.amount}
                date={new Date(transaction.date).toLocaleDateString("id-ID")}
                type={transaction.type}
                color={transaction.color}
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1F2937",
  },
  date: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 4,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },

  // Balance Card
  balanceCardWrapper: {
    marginHorizontal: 16,
    marginVertical: 12,
  },
  balanceCard: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    backgroundColor: "#10B981",
    borderRadius: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  balanceLabel: {
    fontSize: 14,
    color: "#ECFDF5",
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  balanceIcon: {
    opacity: 0.2,
  },

  // Stats Row
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "stretch",
    paddingHorizontal: 0,
    marginVertical: 12,
  },

  // Section
  section: {
    marginVertical: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1F2937",
  },
  seeAll: {
    fontSize: 12,
    color: "#10B981",
    fontWeight: "600",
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
