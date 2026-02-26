import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import {
    FlatList,
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TextStyle,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";

interface InputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "decimal-pad" | "numeric" | "email-address";
  editable?: boolean;
  multiline?: boolean;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  formatCurrency?: boolean;
}

export function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  editable = true,
  multiline = false,
  containerStyle,
  inputStyle,
  formatCurrency = false,
}: InputFieldProps) {
  const handleCurrencyChange = (text: string) => {
    if (!formatCurrency) {
      onChangeText(text);
      return;
    }
    // Remove all non-digit characters
    const numericValue = text.replace(/\D/g, "");
    // Format with thousand separators
    const formatted = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    onChangeText(numericValue); // Store actual numeric value without formatting
  };

  const displayValue = formatCurrency
    ? value.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
    : value;

  return (
    <View style={[styles.inputContainer, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, inputStyle]}
        value={displayValue}
        onChangeText={handleCurrencyChange}
        placeholder={placeholder}
        placeholderTextColor="#D1D5DB"
        keyboardType={keyboardType || "decimal-pad"}
        editable={editable}
        multiline={multiline}
      />
    </View>
  );
}

interface CategorySelectProps {
  label: string;
  selectedCategory: any;
  categories: any[];
  onSelect: (category: any) => void;
}

export function CategorySelect({
  label,
  selectedCategory,
  categories,
  onSelect,
}: CategorySelectProps) {
  const [visible, setVisible] = React.useState(false);

  return (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={styles.selectButton}
        onPress={() => setVisible(true)}
        activeOpacity={0.7}
      >
        <View style={styles.selectedCategory}>
          {selectedCategory ? (
            <>
              <Text style={styles.categoryIcon}>{selectedCategory.icon}</Text>
              <Text style={styles.selectButtonText}>
                {selectedCategory.name}
              </Text>
            </>
          ) : (
            <Text style={styles.placeholderText}>Pilih Kategori</Text>
          )}
        </View>
        <MaterialCommunityIcons name="chevron-down" size={24} color="#9CA3AF" />
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Pilih Kategori</Text>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <MaterialCommunityIcons
                  name="close"
                  size={24}
                  color="#1F2937"
                />
              </TouchableOpacity>
            </View>

            <FlatList
              data={categories}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.categoryOption}
                  onPress={() => {
                    onSelect(item);
                    setVisible(false);
                  }}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.optionIconBg,
                      { backgroundColor: item.color + "20" },
                    ]}
                  >
                    <Text style={styles.optionIcon}>{item.icon}</Text>
                  </View>
                  <View style={styles.optionInfo}>
                    <Text style={styles.optionName}>{item.name}</Text>
                    <Text style={styles.optionType}>
                      {item.type === "income" ? "Pemasukan" : "Pengeluaran"}
                    </Text>
                  </View>
                  {selectedCategory?.id === item.id && (
                    <MaterialCommunityIcons
                      name="check-circle"
                      size={24}
                      color={item.color}
                    />
                  )}
                </TouchableOpacity>
              )}
              scrollEnabled={true}
              style={styles.categoryList}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

interface DatePickerProps {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
}

export function DatePicker({ label, value, onChange }: DatePickerProps) {
  return (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => {
          // You would typically use a native date picker here
          // For now, this is a placeholder
        }}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons name="calendar" size={20} color="#10B981" />
        <Text style={styles.dateButtonText}>
          {value.toLocaleDateString("id-ID", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

interface ButtonProps {
  title: string;
  onPress: () => void;
  type?: "primary" | "secondary" | "danger";
  loading?: boolean;
  disabled?: boolean;
}

export function Button({
  title,
  onPress,
  type = "primary",
  loading = false,
  disabled = false,
}: ButtonProps) {
  const getButtonStyle = () => {
    switch (type) {
      case "secondary":
        return { ...styles.button, ...styles.secondaryButton };
      case "danger":
        return { ...styles.button, ...styles.dangerButton };
      default:
        return { ...styles.button, ...styles.primaryButton };
    }
  };

  const getTextStyle = () => {
    switch (type) {
      case "secondary":
        return { ...styles.buttonText, color: "#10B981" };
      case "danger":
        return { ...styles.buttonText, color: "#FFFFFF" };
      default:
        return { ...styles.buttonText, color: "#FFFFFF" };
    }
  };

  return (
    <TouchableOpacity
      style={[getButtonStyle(), disabled && styles.disabledButton]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <Text style={getTextStyle()}>Loading...</Text>
      ) : (
        <Text style={getTextStyle()}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  inputContainer: {
    marginVertical: 10,
    paddingHorizontal: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: "#1F2937",
    minHeight: 48,
  },

  // Category Select
  selectButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selectedCategory: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  categoryIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  selectButtonText: {
    fontSize: 16,
    color: "#1F2937",
    fontWeight: "500",
  },
  placeholderText: {
    fontSize: 16,
    color: "#D1D5DB",
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "#00000050",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
  },
  categoryList: {
    padding: 16,
  },
  categoryOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  optionIconBg: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  optionIcon: {
    fontSize: 24,
  },
  optionInfo: {
    flex: 1,
  },
  optionName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1F2937",
  },
  optionType: {
    fontSize: 13,
    color: "#9CA3AF",
    marginTop: 3,
  },

  // Date Picker
  dateButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
  },
  dateButtonText: {
    fontSize: 16,
    color: "#1F2937",
    fontWeight: "500",
    marginLeft: 10,
  },

  // Button
  button: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginVertical: 10,
    marginHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 48,
  },
  primaryButton: {
    backgroundColor: "#10B981",
  },
  secondaryButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#10B981",
  },
  dangerButton: {
    backgroundColor: "#EF4444",
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
  },
});
