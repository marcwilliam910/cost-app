import Header from "@/components/Header";
import {useAuth} from "@/context/AuthContext";
import Ionicons from "@expo/vector-icons/Ionicons";
import {Redirect, Tabs} from "expo-router";
import {SafeAreaView} from "react-native-safe-area-context";

const getIconName = (routeName: string): keyof typeof Ionicons.glyphMap => {
  const icons: Record<
    "index" | "recipes" | "inventory" | "alerts",
    keyof typeof Ionicons.glyphMap
  > = {
    index: "trending-up-outline",
    recipes: "calculator-outline",
    inventory: "cube-outline",
    alerts: "notifications-outline",
  };
  return icons[routeName as keyof typeof icons];
};

export default function TabLayout() {
  const {user} = useAuth();

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <SafeAreaView
      style={{flex: 1, position: "relative"}}
      edges={["top", "left", "right"]}
    >
      <Header />
      <Tabs
        screenOptions={({route}) => ({
          headerShown: false,
          tabBarIcon: ({focused}) => (
            <Ionicons
              name={getIconName(route.name)}
              size={24}
              color={focused ? "#10b981" : "#6b7280"}
            />
          ),
          tabBarStyle: {
            position: "absolute",
            left: 0,
            bottom: 0,
            right: 0,
            paddingVertical: 10,
          },

          tabBarActiveTintColor: "#0ecc8f", // emerald-500
          tabBarInactiveTintColor: "#6b7280", // gray-500
        })}
      >
        <Tabs.Screen name="index" options={{title: "Dashboard"}} />
        <Tabs.Screen name="recipes" options={{title: "Recipes"}} />
        <Tabs.Screen name="inventory" options={{title: "Inventory"}} />
        <Tabs.Screen name="alerts" options={{title: "Alerts"}} />
      </Tabs>
    </SafeAreaView>
  );
}
