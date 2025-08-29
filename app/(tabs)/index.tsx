import {useAuth} from "@/context/AuthContext";
import Ionicons from "@expo/vector-icons/Ionicons";
import {LinearGradient} from "expo-linear-gradient";
import {ScrollView, Text, View} from "react-native";

export default function Dashboard() {
  const {user} = useAuth();

  return (
    <ScrollView className="flex-1">
      <View className="gap-6 p-4">
        {/* Welcome Card */}
        <LinearGradient
          colors={["#0ecc8f", "#0FA7B1"]} // exact colors from your screenshot
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={{
            padding: 24,
            borderRadius: 16,
            overflow: "hidden",
          }}
        >
          <Text
            className="mb-2 text-2xl font-bold text-white"
            numberOfLines={2}
          >
            {user?.businessName}
          </Text>
          <Text className="text-emerald-100">
            Smart Costing & Inventory Tracker
          </Text>
        </LinearGradient>

        {/* Quick Stats */}
        <View className="flex-row gap-4">
          <View className="flex-row items-center justify-between flex-1 p-4 bg-white rounded-2xl">
            <View>
              <Text className="mb-1 text-sm text-gray-600">Total Recipes</Text>
              <Text className="text-2xl font-bold text-gray-900">12</Text>
            </View>
            <Ionicons name="calculator-outline" size={30} color="#0ecc8f" />
          </View>
          <View className="flex-row items-center justify-between flex-1 p-4 bg-white rounded-2xl">
            <View>
              <Text className="mb-1 text-sm text-gray-600">Ingredients</Text>
              <Text className="text-2xl font-bold text-gray-900">28</Text>
            </View>
            <Ionicons name="cube-outline" size={30} color="#0564fc" />
          </View>
        </View>

        {/* Recent Alerts */}
        <View className="p-4 bg-white rounded-xl">
          <View className="flex-row items-center gap-1 mb-2">
            <Ionicons name="notifications-outline" size={20} color="tomato" />
            <Text className="font-bold text-gray-500 ">Recent Alerts</Text>
          </View>
          <Text className="text-gray-600">
            Your dashboard content goes here...
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
