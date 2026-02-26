import React from "react";
import {
    StyleProp,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function StatsCard({
  title,
  value,
  subtext,
  icon,
  color = "#10B981",
  style,
}: StatsCardProps) {
  return (
    <View style={[styles.card, { borderLeftColor: color }, style]}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {icon && <View>{icon}</View>}
      </View>
      <Text style={[styles.value, { color }]}>
        {typeof value === "number"
          ? `Rp${value.toLocaleString("id-ID")}`
          : value}
      </Text>
      {subtext && <Text style={styles.subtext}>{subtext}</Text>}
    </View>
  );
}

interface TransactionCardProps {
  icon: string;
  title: string;
  amount: number;
  date: string;
  type: "income" | "expense";
  color?: string;
  onPress?: () => void;
}

export function TransactionCard({
  icon,
  title,
  amount,
  date,
  type,
  color = "#10B981",
  onPress,
}: TransactionCardProps) {
  return (
    <TouchableOpacity
      style={styles.transactionCard}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.iconBg, { backgroundColor: color + "20" }]}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <View style={styles.transactionInfo}>
        <Text style={styles.transactionTitle}>{title}</Text>
        <Text style={styles.transactionDate}>{date}</Text>
      </View>
      <Text
        style={[
          styles.transactionAmount,
          { color: type === "income" ? "#10B981" : "#EF4444" },
        ]}
      >
        {type === "income" ? "+" : "-"}Rp
        {Math.abs(amount).toLocaleString("id-ID")}
      </Text>
    </TouchableOpacity>
  );
}

interface CategoryItemProps {
  icon: string;
  name: string;
  amount: number;
  percentage?: number;
  color?: string;
  onPress?: () => void;
}

export function CategoryItem({
  icon,
  name,
  amount,
  percentage,
  color = "#10B981",
  onPress,
}: CategoryItemProps) {
  return (
    <View style={styles.categoryItem}>
      <View style={styles.categoryHeader}>
        <View style={[styles.categoryIcon, { backgroundColor: color + "20" }]}>
          <Text style={styles.categoryIconText}>{icon}</Text>
        </View>
        <View style={styles.categoryName}>
          <Text style={styles.categoryNameText}>{name}</Text>
          {percentage !== undefined && (
            <Text style={styles.percentageText}>{percentage}%</Text>
          )}
        </View>
      </View>
      <Text style={styles.categoryAmount}>
        Rp{amount.toLocaleString("id-ID")}
      </Text>
      {percentage !== undefined && (
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: color,
                width: `${Math.min(percentage, 100)}%`,
              },
            ]}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginVertical: 10,
    marginHorizontal: 16,
    borderLeftWidth: 5,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  title: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "600",
  },
  value: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtext: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 6,
  },

  // Transaction Card
  transactionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginVertical: 10,
    marginHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  iconBg: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  icon: {
    fontSize: 28,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 3,
  },
  transactionDate: {
    fontSize: 13,
    color: "#9CA3AF",
  },
  transactionAmount: {
    fontSize: 15,
    fontWeight: "700",
  },

  // Category Item
  categoryItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginVertical: 10,
    marginHorizontal: 16,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  categoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  categoryIconText: {
    fontSize: 24,
  },
  categoryName: {
    flex: 1,
  },
  categoryNameText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1F2937",
  },
  percentageText: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 2,
  },
  categoryAmount: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 10,
  },
  progressBar: {
    height: 5,
    backgroundColor: "#E5E7EB",
    borderRadius: 2.5,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2.5,
  },
});
