import {useAuth} from "@/context/AuthContext";
import {useIngredients} from "@/context/IngredientsContext";
import Ionicons from "@expo/vector-icons/Ionicons";
import {LinearGradient} from "expo-linear-gradient";
import {useState} from "react";
import {FlatList, ScrollView, Text, View} from "react-native";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {AppwriteIngredient} from "./inventory";

export default function Dashboard() {
  const {user} = useAuth();
  const [recipeCount, setRecipeCount] = useState(0);
  const insets = useSafeAreaInsets();

  const {ingredients} = useIngredients();

  const ingredientCount = ingredients.length;

  const expiringIngredients = ingredients.filter((ing) => {
    const today = new Date();
    const expiry = new Date(ing.expires);
    const diffDays = Math.ceil(
      (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    return diffDays <= 7; // expiring in 7 days
  });

  return (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{
        paddingBottom: 40 + insets.bottom + 16, // 16 is extra spacing
      }} // 10% of screen height
      nestedScrollEnabled={true}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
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
              <Text className="text-2xl font-bold text-gray-900">
                {recipeCount}
              </Text>
            </View>
            <Ionicons name="calculator-outline" size={30} color="#0ecc8f" />
          </View>
          <View className="flex-row items-center justify-between flex-1 p-4 bg-white rounded-2xl">
            <View>
              <Text className="mb-1 text-sm text-gray-600">Ingredients</Text>
              <Text className="text-2xl font-bold text-gray-900">
                {ingredientCount}
              </Text>
            </View>
            <Ionicons name="cube-outline" size={30} color="#0564fc" />
          </View>
        </View>

        {/* Recent Alerts */}
        <View className="gap-5 p-4 bg-white rounded-xl max-h-96">
          <View className="flex-row items-center gap-1">
            <Ionicons name="notifications-outline" size={20} color="tomato" />
            <Text className="font-bold text-gray-500">Recent Alerts</Text>
          </View>

          {expiringIngredients.length === 0 ? (
            <View className="items-center justify-center p-6 pt-2">
              {/* Your empty state content */}
              <View className="items-center justify-center w-16 h-16 mb-3 rounded-full bg-green-50">
                <Ionicons
                  name="checkmark-circle-outline"
                  size={32}
                  color="#10b981"
                />
              </View>
              <Text className="mb-2 text-base font-semibold text-center text-gray-800">
                All Good Here! 🎉
              </Text>
              <Text className="mb-3 text-sm leading-5 text-center text-gray-500">
                No ingredients are expiring soon.{"\n"}
                Your inventory is well managed!
              </Text>
              <View className="flex-row items-center gap-1 px-3 py-2 rounded-lg bg-gray-50">
                <Ionicons name="bulb-outline" size={14} color="#6b7280" />
                <Text className="text-xs text-gray-600">
                  Check back regularly to stay updated
                </Text>
              </View>
            </View>
          ) : (
            <View className="max-h-60">
              <FlatList
                data={expiringIngredients}
                renderItem={({item}) => <ExpiringCard ingredient={item} />}
                keyExtractor={(item) => item.$id}
                nestedScrollEnabled={true}
              />
            </View>
          )}
        </View>
        <RecipeCard />
      </View>
    </ScrollView>
  );
}

const ExpiringCard = ({ingredient}: {ingredient: AppwriteIngredient}) => {
  // Fix the date calculation to use start of day for both dates
  const today = new Date();
  const todayStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const expiryDate = new Date(ingredient.expires);
  const expiryStart = new Date(
    expiryDate.getFullYear(),
    expiryDate.getMonth(),
    expiryDate.getDate()
  );

  const daysUntilExpiry = Math.ceil(
    (expiryStart.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24)
  );

  const totalAmount =
    ingredient.unit === "piece"
      ? `${ingredient.stock} ${ingredient.unit}`
      : `${ingredient.quantity * ingredient.stock}${ingredient.unit} (${ingredient.stock} packs)`;

  const getCardStyles = () => {
    if (daysUntilExpiry < 0) {
      // Expired - RED with different icon
      return {
        borderColor: "bg-red-50 border-red-200",
        iconBg: "bg-red-100",
        iconName: "close-circle" as const,
        iconColor: "#DC2626",
        titleColor: "text-red-900",
        amountColor: "text-red-700",
        expireColor: "text-red-600",
      };
    } else if (daysUntilExpiry <= 3) {
      // 0-3 days (including today) - RED (critical)
      return {
        borderColor: "bg-red-50 border-red-200",
        iconBg: "bg-red-100",
        iconName: "alert-circle" as const,
        iconColor: "#DC2626",
        titleColor: "text-red-900",
        amountColor: "text-red-700",
        expireColor: "text-red-600",
      };
    } else {
      // More than 3 days - YELLOW (warning)
      return {
        borderColor: "bg-yellow-50 border-yellow-300",
        iconBg: "bg-yellow-100",
        iconName: "warning-outline" as const,
        iconColor: "#F59E0B",
        titleColor: "text-yellow-900",
        amountColor: "text-yellow-700",
        expireColor: "text-yellow-600",
      };
    }
  };

  const styles = getCardStyles();

  return (
    <View
      className={`flex-row items-center p-3 mb-2 border rounded-lg ${styles.borderColor}`}
    >
      <View
        className={`items-center justify-center w-10 h-10 mr-3 rounded-full ${styles.iconBg}`}
      >
        <Ionicons name={styles.iconName} size={20} color={styles.iconColor} />
      </View>

      <View className="flex-1">
        <Text className={`text-base font-semibold ${styles.titleColor}`}>
          {ingredient.name}
        </Text>
        <Text className={`text-sm ${styles.amountColor}`}>{totalAmount}</Text>
        <Text className={`text-xs ${styles.expireColor}`}>
          {daysUntilExpiry < 0
            ? `Expired ${Math.abs(daysUntilExpiry)} day${Math.abs(daysUntilExpiry) !== 1 ? "s" : ""} ago`
            : daysUntilExpiry === 0
              ? "Expires today"
              : daysUntilExpiry === 1
                ? "Expires tomorrow"
                : `Expires in ${daysUntilExpiry} days`}
        </Text>
      </View>
    </View>
  );
};

const RecipeCard = () => {
  const dummyData = [
    {
      id: 1,
      name: "Chocolate Cake",
      servings: 8,
      cost: "₱128.50",
      price: "₱22.49",
      totalAmount: "₱179.92", // 8 servings × ₱22.49
      pricePerServing: "₱22.49",
    },
    {
      id: 2,
      name: "Beef Stir Fry",
      servings: 4,
      cost: "₱245.00",
      price: "₱61.25",
      totalAmount: "₱245.00", // 4 servings × ₱61.25
      pricePerServing: "₱61.25",
    },
    {
      id: 3,
      name: "Chicken Adobo",
      servings: 6,
      cost: "₱180.75",
      price: "₱30.13",
      totalAmount: "₱180.78", // 6 servings × ₱30.13
      pricePerServing: "₱30.13",
    },
  ];

  return (
    <View className="p-4 bg-white rounded-xl">
      <Text className="mb-4 text-lg font-semibold text-gray-800">
        Recent Recipes
      </Text>

      {dummyData.map((recipe) => (
        <View key={recipe.id} className="p-4 mb-3 bg-gray-100 rounded-lg">
          <View className="flex-row items-start justify-between mb-2">
            <View className="flex-1">
              <Text className="mb-1 text-base font-semibold text-gray-800">
                {recipe.name}
              </Text>
              <Text className="text-sm text-gray-500">
                {recipe.servings} servings
              </Text>
            </View>
            <Text className="text-base font-semibold text-teal-600">
              ₱{recipe.pricePerServing.slice(1)}/serving
            </Text>
          </View>

          <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
            <Text className="text-sm text-gray-500">Cost: {recipe.cost}</Text>
            <Text className="text-sm font-medium text-gray-700">
              Total: {recipe.totalAmount}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
};
