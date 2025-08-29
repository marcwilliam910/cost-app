import {ScrollView, Text, View} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";

export default function Alerts() {
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1">
        <View className="p-4">
          <View className="p-6 bg-white rounded-xl">
            <Text className="mb-2 text-xl font-bold text-gray-900">
              Notifications & Alerts
            </Text>
            <Text className="text-gray-600">
              Stay updated with expiry dates and low stock...
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
