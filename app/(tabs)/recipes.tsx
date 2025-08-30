import Ionicons from "@expo/vector-icons/Ionicons";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
import {useFocusEffect} from "expo-router";
import {useCallback, useMemo, useRef, useState} from "react";
import {
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Recipes() {
  const [recipes, setRecipes] = useState([
    {id: 1, name: "Chocolate Cake", servings: 8, cost: 250, price: 350},
    // {id: 2, name: "Chocolate Cake", servings: 8, cost: 250, price: 350},
    // {id: 3, name: "Chocolate Cake", servings: 8, cost: 250, price: 350},
    // {id: 4, name: "Chocolate Cake", servings: 8, cost: 250, price: 350},
    // {id: 5, name: "Chocolate Cake", servings: 8, cost: 250, price: 350},
    // {id: 6, name: "Chocolate Cake", servings: 8, cost: 250, price: 350},
    // {id: 7, name: "Chocolate Cake", servings: 8, cost: 250, price: 350},
    // {id: 8, name: "Chocolate Cake", servings: 8, cost: 250, price: 350},
    // {id: 9, name: "Chocolate Cake", servings: 8, cost: 250, price: 350},
    // {id: 11, name: "Chocolate Cake", servings: 8, cost: 250, price: 350},
    // {id: 12, name: "Chocolate Cake", servings: 8, cost: 250, price: 350},
    // {id: 13, name: "Chocolate Cake", servings: 8, cost: 250, price: 350},
    // {id: 14, name: "Chocolate Cake", servings: 8, cost: 250, price: 350},
  ]);
  const [isCustomProfit, setIsCustomProfit] = useState(false);
  const [customProfit, setCustomProfit] = useState("");

  const [newRecipe, setNewRecipe] = useState({
    name: "",
    servings: "",
    targetProfit: "",
  });

  // Bottom Sheet refs and state
  const addRecipeSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["90%"], []);

  // Bottom Sheet handlers
  const handleOpenSheet = useCallback(() => {
    addRecipeSheetRef.current?.expand();
  }, []);

  const handleCloseSheet = useCallback(() => {
    addRecipeSheetRef.current?.close();
    Keyboard.dismiss();
    cleanInputFields();
  }, []);

  const cleanInputFields = () => {
    setNewRecipe({name: "", servings: "", targetProfit: ""});
    setIsCustomProfit(false);
    setCustomProfit("");
  };

  const handleAddRecipe = () => {
    if (newRecipe.name && newRecipe.servings) {
      setRecipes([
        ...recipes,
        {
          id: Date.now(),
          name: newRecipe.name,
          servings: parseInt(newRecipe.servings),
          cost: Math.random() * 200 + 100, // Mock cost
          price: Math.random() * 300 + 200, // Mock price
        },
      ]);
      handleCloseSheet();
    }
  };

  const onFormChange = (field: string, value: string) => {
    setNewRecipe((prev) => ({...prev, [field]: value}));
  };

  useFocusEffect(
    useCallback(() => {
      cleanInputFields();
      addRecipeSheetRef.current?.close();
    }, [])
  );

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    []
  );
  return (
    <View style={{flex: 1}}>
      {/* Backdrop overlay when sheet is open */}

      <View style={{flex: 1}}>
        {/* Header with Add Button */}
        <View className="flex-row items-center justify-between p-4">
          <Text className="text-xl font-bold text-gray-900">My Recipes</Text>
          <TouchableOpacity
            onPress={handleOpenSheet}
            className="p-3 rounded-full bg-emerald-500"
            activeOpacity={0.8}
          >
            <Ionicons name="restaurant" size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Recipe List */}
        <ScrollView className="flex-1 px-4">
          {recipes.map((recipe) => (
            <View key={recipe.id} className="p-4 mb-3 bg-white rounded-xl">
              <View className="flex-row items-start justify-between mb-3">
                <View className="flex-1">
                  <Text className="text-lg font-semibold text-gray-900">
                    {recipe.name}
                  </Text>
                  <Text className="text-sm text-gray-600">
                    {recipe.servings} servings
                  </Text>
                </View>
                <View className="flex-row">
                  <TouchableOpacity className="p-2" activeOpacity={0.7}>
                    <Ionicons name="create-outline" size={16} color="#6b7280" />
                  </TouchableOpacity>
                  <TouchableOpacity className="p-2" activeOpacity={0.7}>
                    <Ionicons name="trash-outline" size={16} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>

              <View className="flex-row items-center justify-between pt-3 border-t border-gray-100">
                <View>
                  <Text className="text-xs text-gray-500">Cost</Text>
                  <Text className="font-medium text-gray-900">
                    ₱{recipe.cost.toFixed(2)}
                  </Text>
                </View>
                <View>
                  <Text className="text-xs text-gray-500">
                    Price per serving
                  </Text>
                  <Text className="text-lg font-bold text-emerald-600">
                    ₱{recipe.price.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
      <BottomSheet
        ref={addRecipeSheetRef}
        index={-1}
        // Add these props for better keyboard handling:
        keyboardBehavior="extend"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustPan"
        enableDynamicSizing={false}
        snapPoints={snapPoints}
        onClose={() => {
          Keyboard.dismiss();
          cleanInputFields();
        }}
        handleIndicatorStyle={{backgroundColor: "#d1d5db"}}
        backdropComponent={renderBackdrop}
      >
        <BottomSheetScrollView
          className="flex-1 px-6 py-4 mb-20"
          contentContainerStyle={{
            paddingBottom: Platform.OS === "ios" ? 100 : 50,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Sheet Header */}
          <View className="flex-row items-center justify-between px-4 pb-4">
            <Text className="text-xl font-semibold text-gray-900">
              Add New Recipe
            </Text>
            <Pressable onPress={handleCloseSheet} className="p-2 -mr-2">
              <Ionicons name="close" size={24} color="#6b7280" />
            </Pressable>
          </View>

          <View className="gap-5">
            {/* Recipe Name */}

            <View className="gap-2">
              <Text className="text-sm font-medium text-gray-700">
                Recipe Name
              </Text>
              <BottomSheetTextInput
                value={newRecipe.name}
                onChangeText={(text) => onFormChange("name", text)}
                placeholder="Enter recipe name"
                className="p-4 text-gray-900 border border-gray-200 bg-gray-50 rounded-xl"
                placeholderTextColor="#9ca3af"
              />
            </View>

            {/* Servings */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-gray-700">
                Number of Servings
              </Text>
              <BottomSheetTextInput
                value={newRecipe.servings}
                onChangeText={(text) => onFormChange("servings", text)}
                placeholder="e.g. 8"
                keyboardType="numeric"
                className="p-4 text-gray-900 border border-gray-200 bg-gray-50 rounded-xl"
                placeholderTextColor="#9ca3af"
              />
            </View>

            {/* Profit Margin */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-gray-700 ">
                Target Profit Margin (%)
              </Text>
              <View className="gap-2">
                <View className="flex-row gap-2">
                  {["20", "30", "40", "50"].map((percentage) => (
                    <TouchableOpacity
                      key={percentage}
                      onPress={() => {
                        onFormChange("targetProfit", percentage);
                        setIsCustomProfit(false);
                      }}
                      className={`flex-1 py-3 rounded-xl border-2 ${
                        newRecipe.targetProfit === percentage
                          ? "border-emerald-500 bg-emerald-50"
                          : "border-gray-200 bg-white"
                      }`}
                      activeOpacity={0.8}
                    >
                      <Text
                        className={`text-center font-medium ${
                          newRecipe.targetProfit === percentage
                            ? "text-emerald-700"
                            : "text-gray-700"
                        }`}
                      >
                        {percentage}%
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <View className="flex-row items-center gap-3">
                  <Pressable
                    className={`grow py-3 rounded-xl border-2 ${
                      isCustomProfit
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-gray-200 bg-white"
                    }`}
                    onPress={() => {
                      setIsCustomProfit(true);
                      onFormChange("targetProfit", customProfit);
                    }}
                  >
                    <Text
                      className={`text-center font-medium ${
                        isCustomProfit ? "text-emerald-700" : "text-gray-700"
                      }`}
                    >
                      Custom
                    </Text>
                  </Pressable>
                  {isCustomProfit && (
                    <>
                      <Text className="font-bold text-gray-700">=</Text>
                      <BottomSheetTextInput
                        value={customProfit}
                        onChangeText={(text) => {
                          onFormChange("targetProfit", text);
                          setCustomProfit(text);
                        }}
                        placeholder="25%"
                        keyboardType="numeric"
                        className="w-20 text-center text-gray-900 border border-gray-200 bg-gray-50 rounded-xl"
                        placeholderTextColor="#9ca3af"
                      />
                    </>
                  )}
                </View>
              </View>
            </View>

            {/* Ingredients Section */}
            <View>
              <Text className="mb-3 text-sm font-medium text-gray-700">
                Ingredients
              </Text>
              <View className="p-4 bg-gray-50 rounded-xl">
                <Text className="py-4 text-center text-gray-500">
                  Ingredient selection will go here
                </Text>
              </View>
            </View>

            {/* Action Buttons */}
            <View className="gap-3">
              <TouchableOpacity
                onPress={handleAddRecipe}
                className="flex-1 py-4 bg-emerald-500 rounded-xl"
                activeOpacity={0.8}
              >
                <Text className="font-medium text-center text-white">
                  Add Recipe
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCloseSheet}
                className="flex-1 py-4 border border-gray-300 rounded-xl"
                activeOpacity={0.8}
              >
                <Text className="font-medium text-center text-gray-700">
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
}
