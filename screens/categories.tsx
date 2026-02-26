import { SuccessPopup } from "@/components/success-popup";
import { useFinance } from "@/contexts/finance";
import { Category } from "@/types/finance";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface FormData {
  name: string;
  icon: string;
  color: string;
}

const ICON_OPTIONS = [
  "💼",
  "🎁",
  "💻",
  "📈",
  "🍔",
  "🚗",
  "🛍️",
  "💡",
  "🎬",
  "⚕️",
  "📌",
  "🎓",
  "✈️",
  "🏠",
  "💰",
  "📱",
  "👕",
  "🍕",
  "🚕",
  "💪",
];

const COLOR_OPTIONS = [
  "#10B981",
  "#06B6D4",
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
  "#F59E0B",
  "#EF4444",
  "#F97316",
  "#6B7280",
  "#64748B",
];

export function CategoriesScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { categories, addCategory, updateCategory, deleteCategory } =
    useFinance();
  const [selectedType, setSelectedType] = useState<"income" | "expense">(
    "expense",
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    icon: "📌",
    color: "#10B981",
  });
  const [successVisible, setSuccessVisible] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const filteredCategories = categories.filter(
    (cat) => cat.type === selectedType,
  );

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData({
      name: "",
      icon: "📌",
      color: "#10B981",
    });
    setModalVisible(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      icon: category.icon,
      color: category.color,
    });
    setModalVisible(true);
  };

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setSuccessVisible(true);
  };

  const handleSaveCategory = async () => {
    if (!formData.name.trim()) {
      Alert.alert("Validasi", "Nama kategori tidak boleh kosong");
      return;
    }

    try {
      setLoading(true);

      if (editingCategory) {
        await updateCategory({
          ...editingCategory,
          name: formData.name.trim(),
          icon: formData.icon,
          color: formData.color,
        });
        showSuccess("Kategori berhasil diperbarui");
      } else {
        const newCategory: Category = {
          id: `cat_${Date.now()}_${Math.random()}`,
          name: formData.name.trim(),
          icon: formData.icon,
          color: formData.color,
          type: selectedType,
        };
        await addCategory(newCategory);
        showSuccess("Kategori berhasil ditambahkan");
      }

      setModalVisible(false);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Terjadi kesalahan",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = (category: Category) => {
    Alert.alert(
      "Hapus Kategori",
      `Apakah Anda yakin ingin menghapus kategori "${category.name}"?`,
      [
        { text: "Batal", onPress: () => {}, style: "cancel" },
        {
          text: "Hapus",
          onPress: async () => {
            try {
              await deleteCategory(category.id);
              showSuccess("Kategori berhasil dihapus");
            } catch (error) {
              Alert.alert(
                "Error",
                error instanceof Error
                  ? error.message
                  : "Gagal menghapus kategori",
              );
            }
          },
          style: "destructive",
        },
      ],
    );
  };

  return (
    <>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[{ paddingTop: Math.max(insets.top, 10) }]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitle}>
            <Text style={styles.title}>Kategori</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={openAddModal}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="plus" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.subtitle}>
            Kelola kategori pengeluaran dan pemasukan
          </Text>
        </View>

        {/* Type Selector */}
        <View style={styles.typeSelector}>
          <TouchableOpacity
            style={[
              styles.typeTab,
              selectedType === "expense" && styles.typeTabActive,
            ]}
            onPress={() => setSelectedType("expense")}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name="minus-circle"
              size={20}
              color={selectedType === "expense" ? "#FFFFFF" : "#9CA3AF"}
            />
            <Text
              style={[
                styles.typeTabText,
                selectedType === "expense" && styles.typeTabTextActive,
              ]}
            >
              Pengeluaran
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeTab,
              selectedType === "income" && styles.typeTabActive,
            ]}
            onPress={() => setSelectedType("income")}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name="plus-circle"
              size={20}
              color={selectedType === "income" ? "#FFFFFF" : "#9CA3AF"}
            />
            <Text
              style={[
                styles.typeTabText,
                selectedType === "income" && styles.typeTabTextActive,
              ]}
            >
              Pemasukan
            </Text>
          </TouchableOpacity>
        </View>

        {/* Categories Grid */}
        <View style={styles.grid}>
          {filteredCategories.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons
                name="folder-open"
                size={48}
                color="#D1D5DB"
              />
              <Text style={styles.emptyText}>Belum ada kategori</Text>
            </View>
          ) : (
            filteredCategories.map((category) => (
              <View key={category.id} style={styles.categoryCard}>
                <TouchableOpacity
                  style={styles.categoryCardContent}
                  onLongPress={() => handleDeleteCategory(category)}
                  onPress={() => openEditModal(category)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: category.color + "20" },
                    ]}
                  >
                    <Text style={styles.icon}>{category.icon}</Text>
                  </View>
                  <Text style={styles.categoryName}>{category.name}</Text>
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => openEditModal(category)}
                      activeOpacity={0.6}
                    >
                      <MaterialCommunityIcons
                        name="pencil"
                        size={14}
                        color="#3B82F6"
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.deleteButton]}
                      onPress={() => handleDeleteCategory(category)}
                      activeOpacity={0.6}
                    >
                      <MaterialCommunityIcons
                        name="trash-can"
                        size={14}
                        color="#EF4444"
                      />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <MaterialCommunityIcons name="lightbulb" size={20} color="#D97706" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Tips</Text>
            <Text style={styles.infoText}>
              • Tap untuk edit kategori{"\n"}• Long press untuk hapus{"\n"}•
              Gunakan kategori yang sesuai untuk tracking lebih baik
            </Text>
          </View>
        </View>

        <View style={styles.spacing} />
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingCategory ? "Edit Kategori" : "Tambah Kategori"}
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={24}
                  color="#6B7280"
                />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalBody}
              showsVerticalScrollIndicator={false}
            >
              {/* Name Input */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Nama Kategori</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan nama kategori"
                  value={formData.name}
                  onChangeText={(text) =>
                    setFormData({ ...formData, name: text })
                  }
                  placeholderTextColor="#D1D5DB"
                />
              </View>

              {/* Icon Selector */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Pilih Ikon</Text>
                <View style={styles.iconGrid}>
                  {ICON_OPTIONS.map((icon) => (
                    <TouchableOpacity
                      key={icon}
                      style={[
                        styles.iconOption,
                        formData.icon === icon && styles.iconOptionActive,
                      ]}
                      onPress={() => setFormData({ ...formData, icon })}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.iconOptionText}>{icon}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Color Selector */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Pilih Warna</Text>
                <View style={styles.colorGrid}>
                  {COLOR_OPTIONS.map((color) => (
                    <TouchableOpacity
                      key={color}
                      style={[
                        styles.colorOption,
                        { backgroundColor: color },
                        formData.color === color && styles.colorOptionActive,
                      ]}
                      onPress={() => setFormData({ ...formData, color })}
                      activeOpacity={0.7}
                    >
                      {formData.color === color && (
                        <MaterialCommunityIcons
                          name="check"
                          size={20}
                          color="#FFFFFF"
                        />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Preview */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Preview</Text>
                <View style={styles.previewBox}>
                  <View
                    style={[
                      styles.previewIcon,
                      { backgroundColor: formData.color + "20" },
                    ]}
                  >
                    <Text style={styles.previewIconText}>{formData.icon}</Text>
                  </View>
                  <Text style={styles.previewName}>
                    {formData.name || "Nama kategori"}
                  </Text>
                </View>
              </View>
            </ScrollView>

            {/* Modal Footer */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelButtonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.saveButton,
                  loading && styles.saveButtonDisabled,
                ]}
                onPress={handleSaveCategory}
                disabled={loading}
                activeOpacity={0.7}
              >
                <Text style={styles.saveButtonText}>
                  {loading ? "Menyimpan..." : "Simpan"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Success Popup */}
      <SuccessPopup
        visible={successVisible}
        message={successMessage}
        onDisappear={() => setSuccessVisible(false)}
      />
    </>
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
  headerTitle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1F2937",
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#9CA3AF",
  },

  // Type Selector
  typeSelector: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginVertical: 12,
    gap: 8,
  },
  typeTab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#E5E7EB",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  typeTabActive: {
    backgroundColor: "#10B981",
  },
  typeTabText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
  },
  typeTabTextActive: {
    color: "#FFFFFF",
  },

  // Grid
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 8,
    marginVertical: 12,
  },
  emptyContainer: {
    flex: 1,
    minHeight: 200,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 12,
  },
  categoryCard: {
    width: "33.33%",
    aspectRatio: 1,
    padding: 8,
  },
  categoryCardContent: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  icon: {
    fontSize: 28,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1F2937",
    textAlign: "center",
    marginBottom: 8,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 6,
  },
  actionButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#DBEAFE",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButton: {
    backgroundColor: "#FEE2E2",
  },

  // Info Card
  infoCard: {
    marginHorizontal: 16,
    marginVertical: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: "#FEF3C7",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    borderLeftWidth: 4,
    borderLeftColor: "#D97706",
  },
  infoContent: {
    flex: 1,
    marginLeft: 10,
  },
  infoTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#92400E",
  },
  infoText: {
    fontSize: 12,
    color: "#92400E",
    marginTop: 4,
    lineHeight: 18,
  },

  spacing: {
    height: 100,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
  },
  modalBody: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#1F2937",
    backgroundColor: "#F9FAFB",
  },
  iconGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  iconOption: {
    width: "22%",
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  iconOptionActive: {
    backgroundColor: "#DBEAFE",
    borderColor: "#3B82F6",
  },
  iconOptionText: {
    fontSize: 28,
  },
  colorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  colorOption: {
    width: "22%",
    aspectRatio: 1,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "transparent",
  },
  colorOptionActive: {
    borderColor: "#1F2937",
  },
  previewBox: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  previewIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  previewIconText: {
    fontSize: 32,
  },
  previewName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
  },
  modalFooter: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
