import { BottomNavBar } from "@/components/bottom-nav-bar";
import { AddTransactionScreen } from "@/screens/add-transaction";
import { CategoriesScreen } from "@/screens/categories";
import { DashboardScreen } from "@/screens/dashboard";
import { ReportsScreen } from "@/screens/reports";
import { TransactionsScreen } from "@/screens/transactions";
import React, { useState } from "react";
import { SafeAreaView, View } from "react-native";

export default function ScreensLayout() {
  const [currentRoute, setCurrentRoute] = useState("dashboard");

  const navigation = {
    navigate: (route: string) => setCurrentRoute(route),
    goBack: () => setCurrentRoute("dashboard"),
  };

  const renderScreen = () => {
    switch (currentRoute) {
      case "dashboard":
        return <DashboardScreen navigation={navigation} />;
      case "transactions":
        return <TransactionsScreen navigation={navigation} />;
      case "add":
        return <AddTransactionScreen navigation={navigation} />;
      case "categories":
        return <CategoriesScreen navigation={navigation} />;
      case "reports":
        return <ReportsScreen navigation={navigation} />;
      default:
        return <DashboardScreen navigation={navigation} />;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <View style={{ flex: 1 }}>
        {renderScreen()}
        <BottomNavBar
          currentRoute={currentRoute}
          onNavigate={setCurrentRoute}
        />
      </View>
    </SafeAreaView>
  );
}
