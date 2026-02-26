import { SuccessPopup } from "@/components/success-popup";
import { Button, CategorySelect, InputField } from "@/components/ui/form";
import { useFinance } from "@/contexts/finance";
import { TransactionType } from "@/types/finance";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useEffect, useState } from "react";
import {
    Alert,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width: screenWidth } = Dimensions.get("window");

export function AddTransactionScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const {
    addTransaction,
    categories: allCategories,
    refreshStats,
  } = useFinance();

  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const categories = allCategories.filter((cat) => cat.type === type);

  useEffect(() => {
    if (categories.length > 0 && !selectedCategory) {
      setSelectedCategory(categories[0]);
    }
  }, [type, categories]);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleSave = async () => {
    if (!amount || !selectedCategory) {
      Alert.alert("Validasi", "Mohon isi semua field yang diperlukan");
      return;
    }

    try {
      setSaving(true);
      await addTransaction({
        amount: parseFloat(amount),
        description: description || "Tanpa deskripsi",
        categoryId: selectedCategory.id,
        type,
        date: date.getTime(),
      });

      setSuccessMessage("Transaksi berhasil ditambahkan");
      setSuccessVisible(true);

      // Reset form
      setAmount("");
      setDescription("");
      setSelectedCategory(categories[0] || null);
      setDate(new Date());
      setType("expense");

      // Navigate back or stay
      setTimeout(() => {
        navigation?.navigate("dashboard");
      }, 3500);
    } catch (error) {
      Alert.alert("Error", "Gagal menambahkan transaksi");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top + 20, 40) },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Tambah Transaksi</Text>
          <Text style={styles.subtitle}>
            Catat pengeluaran atau pemasukan Anda
          </Text>
        </View>

        {/* Type Selector */}
        <View style={styles.typeContainer}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              type === "expense" && styles.typeButtonActive,
              type === "expense" && styles.expenseActive,
            ]}
            onPress={() => {
              setType("expense");
              setSelectedCategory(null);
            }}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name="minus-circle"
              size={24}
              color={type === "expense" ? "#FFFFFF" : "#EF4444"}
            />
            <Text
              style={[
                styles.typeButtonText,
                type === "expense" && styles.typeButtonTextActive,
              ]}
            >
              Pengeluaran
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeButton,
              type === "income" && styles.typeButtonActive,
              type === "income" && styles.incomeActive,
            ]}
            onPress={() => {
              setType("income");
              setSelectedCategory(null);
            }}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name="plus-circle"
              size={24}
              color={type === "income" ? "#FFFFFF" : "#10B981"}
            />
            <Text
              style={[
                styles.typeButtonText,
                type === "income" && styles.typeButtonTextActive,
              ]}
            >
              Pemasukan
            </Text>
          </TouchableOpacity>
        </View>

        {/* Amount Input */}
        <View style={styles.amountSection}>
          <Text style={styles.amountLabel}>Nominal</Text>
          <View style={styles.amountInputContainer}>
            <Text style={styles.currencySymbol}>Rp</Text>
            <TextInput
              style={styles.amountInput}
              value={amount.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
              onChangeText={(text) => {
                const numericValue = text.replace(/\D/g, "");
                setAmount(numericValue);
              }}
              placeholder="Masukkan nominal"
              placeholderTextColor="#D1D5DB"
              keyboardType="decimal-pad"
            />
          </View>
        </View>

        {/* Category Select */}
        {selectedCategory && (
          <CategorySelect
            label="Kategori"
            selectedCategory={selectedCategory}
            categories={categories}
            onSelect={setSelectedCategory}
          />
        )}

        {/* Description */}
        <InputField
          label="Deskripsi (opsional)"
          value={description}
          onChangeText={setDescription}
          placeholder="Tambahkan catatan..."
        />

        {/* Date Picker */}
        <View style={styles.dateSection}>
          <Text style={styles.label}>Tanggal Transaksi</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="calendar" size={20} color="#10B981" />
            <Text style={styles.dateButtonText}>
              {date.toLocaleDateString("id-ID", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </Text>
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={handleDateChange}
          />
        )}

        {/* Summary */}
        <View style={styles.summaryBox}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Transaksi</Text>
            <Text
              style={[
                styles.summaryValue,
                { color: type === "income" ? "#10B981" : "#EF4444" },
              ]}
            >
              {type === "income" ? "+" : "-"}Rp
              {(parseFloat(amount) || 0).toLocaleString("id-ID")}
            </Text>
          </View>
        </View>

        {/* Buttons */}
        <Button
          title={saving ? "Menyimpan..." : "Simpan Transaksi"}
          onPress={handleSave}
          type="primary"
          disabled={saving || !amount}
        />

        <Button
          title="Batal"
          onPress={() => navigation?.goBack()}
          type="secondary"
          disabled={saving}
        />

        <View style={styles.spacing} />
      </ScrollView>
      <SuccessPopup
        visible={successVisible}
        message={successMessage}
        onDisappear={() => setSuccessVisible(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // Header
  header: {
    paddingHorizontal: 16,
    marginBottom: 24,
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

  // Type Selector
  typeContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 24,
    gap: 12,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  typeButtonActive: {
    borderColor: "transparent",
  },
  expenseActive: {
    backgroundColor: "#EF4444",
  },
  incomeActive: {
    backgroundColor: "#10B981",
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  typeButtonTextActive: {
    color: "#FFFFFF",
  },

  // Amount
  amountSection: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  amountLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 8,
  },
  amountInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#10B981",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  amountInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
    padding: 0,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#10B981",
  },

  // Date
  dateSection: {
    paddingHorizontal: 16,
    marginVertical: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 8,
  },
  dateButton: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  dateButtonText: {
    fontSize: 14,
    color: "#1F2937",
    fontWeight: "500",
    marginLeft: 8,
  },

  // Summary
  summaryBox: {
    marginHorizontal: 16,
    marginVertical: 20,
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: "#ECFDF5",
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#10B981",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 14,
    color: "#059669",
    fontWeight: "600",
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "bold",
  },

  spacing: {
    height: 20,
  },
});
