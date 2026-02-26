import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Animated, StyleSheet, TouchableOpacity, View } from "react-native";

interface BottomNavBarProps {
  onNavigate: (name: string) => void;
  currentRoute: string;
}

export function BottomNavBar({ onNavigate, currentRoute }: BottomNavBarProps) {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePress = (routeName: string) => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.85,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    onNavigate(routeName);
  };

  const navItems = [
    { name: "dashboard", icon: "home", label: "Beranda" },
    { name: "transactions", icon: "swap-horizontal", label: "Transaksi" },
    { name: "add", icon: "plus-circle", label: "Tambah" },
    { name: "categories", icon: "tag-multiple", label: "Kategori" },
    { name: "reports", icon: "chart-bar", label: "Laporan" },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.navBar}>
        {navItems.map((item) => (
          <TouchableOpacity
            key={item.name}
            style={styles.navItem}
            activeOpacity={0.7}
            onPress={() => handlePress(item.name)}
          >
            <Animated.View
              style={[
                styles.iconContainer,
                currentRoute === item.name && styles.activeIconContainer,
                currentRoute === item.name && {
                  transform: [{ scale: 1.1 }],
                },
              ]}
            >
              <MaterialCommunityIcons
                name={item.icon as any}
                size={currentRoute === item.name ? 26 : 24}
                color={currentRoute === item.name ? "#10B981" : "#9CA3AF"}
              />
            </Animated.View>
            {currentRoute === item.name && (
              <View style={styles.label}>
                <View style={styles.labelText} />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  navBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    height: 70,
    backgroundColor: "#FFFFFF",
    paddingBottom: 10,
  },
  navItem: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  activeIconContainer: {
    backgroundColor: "#10B98120",
  },
  label: {
    position: "absolute",
    bottom: 5,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  labelText: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#10B981",
  },
});
