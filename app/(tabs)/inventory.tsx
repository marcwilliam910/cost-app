import InventoryCard from "@/components/InventoryCard";
import {useAuth} from "@/context/AuthContext";
import {createDocument, getTableData} from "@/lib/services/databaseService";
import {subscribeUserIngredients} from "@/lib/services/subscriptionServices";
import Ionicons from "@expo/vector-icons/Ionicons";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
import DateTimePicker from "@react-native-community/datetimepicker";
import {Picker} from "@react-native-picker/picker";
import {useFocusEffect} from "expo-router";
import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  Platform,
  Pressable,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import {useSafeAreaInsets} from "react-native-safe-area-context";

export type AppwriteIngredient = {
  $id: string;
  name: string;
  stock: number;
  unit: string;
  userId: string;
  quantity: number;
  cost: number;
  expires: Date;
};

type Ingredient = {
  name: string;
  stock: string;
  unit: string;
  quantity: string;
  cost: string;
  expires: Date;
};

interface IngredientSubscriptionDoc {
  id: string;
  name: string;
  stock: number;
  unit: string;
  quantity: number;
  cost: number;
  expires: Date;
}

type IngredientEventType = "create" | "update" | "delete";

// utils/validateIngredient.ts
export type IngredientInput = {
  name: string;
  unit: string;
  stock: number;
  quantity: number;
  cost: number;
  expires: Date;
};

export type IngredientErrors = Partial<Record<keyof IngredientInput, string>>;

export function validateIngredient(
  input: IngredientInput,
  setErrors: any
): Boolean {
  const errors: IngredientErrors = {};
  let isValid = true;

  console.log(input);

  if (!input.name?.trim()) {
    errors.name = "Name is required";
    isValid = false;
  }
  if (!input.unit?.trim() || isNaN(input.quantity) || input.quantity < 1) {
    errors.unit = "Unit and non-zero quantity is required";
    isValid = false;
  }

  if (isNaN(input.stock) || input.stock < 1) {
    errors.stock = "Stock must be greater than 0";
    isValid = false;
  }

  if (isNaN(input.cost) || input.cost < 1) {
    errors.cost = "Cost must be greater than 0";
    isValid = false;
  }

  if (input.expires && isNaN(Date.parse(input.expires.toString()))) {
    errors.expires = "Expires must be a valid date";
    isValid = false;
  }

  setErrors(errors);
  return isValid;
}

export default function Inventory() {
  const snapPoints = useMemo(() => ["90%"], []);
  const addInventorySheetRef = useRef<BottomSheet>(null);
  const [ingredients, setIngredients] = useState<AppwriteIngredient[]>([]);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [ingredient, setIngredient] = useState<Ingredient>({
    name: "",
    stock: "",
    unit: "",
    quantity: "",
    cost: "",
    expires: new Date(),
  });
  const [errors, setErrors] = useState<IngredientErrors>({});
  const [loading, setLoading] = useState(true);
  const {user} = useAuth();
  const insets = useSafeAreaInsets();
  const {height, width} = useWindowDimensions();

  // usable height minus header/tabs (safe areas)
  const usableHeight = height - insets.top - insets.bottom;

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    async function setupIngredientsSubscription() {
      try {
        setLoading(true);
        // Initial fetch
        const ingredients = await getTableData(
          "ingredients",
          user?.$id as string
        );
        setIngredients(ingredients);

        // Subscribe
        unsubscribe = subscribeUserIngredients(user!.$id, (doc, event) => {
          setIngredients((prev) => {
            if (event === "create") return [...prev, doc];
            if (event === "update")
              return prev.map((ing) => (ing.$id === doc.$id ? doc : ing));
            if (event === "delete")
              return prev.filter((ing) => ing.$id !== doc.$id);
            return prev;
          });
        });
      } catch (error) {
        console.error("Error setting up ingredients subscription:", error);
      } finally {
        setLoading(false);
      }
    }

    if (user?.$id) {
      setupIngredientsSubscription();
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const cleanInputFields = () => {
    setIngredient({
      name: "",
      stock: "",
      unit: "",
      quantity: "",
      cost: "",
      expires: new Date(),
    });
  };

  const onFormChange = (field: string, value: string | Date | null) => {
    setIngredient((prev) => ({...prev, [field]: value}));
  };

  const handleOpenSheet = useCallback(() => {
    addInventorySheetRef.current?.expand();
  }, []);

  const handleCloseSheet = useCallback(() => {
    addInventorySheetRef.current?.close();
    Keyboard.dismiss();
    cleanInputFields();
  }, []);

  const handleAddIngredient = useCallback(async () => {
    if (
      !validateIngredient(
        {
          name: ingredient.name.trim(),
          unit: ingredient.unit.trim(),
          stock: Number(ingredient.stock),
          quantity: Number(ingredient.quantity),
          cost: Number(ingredient.cost),
          expires: ingredient.expires,
        },
        setErrors
      )
    )
      return;

    try {
      const payload: Omit<AppwriteIngredient, "$id"> = {
        name: ingredient.name.trim(),
        stock: Number(ingredient.stock),
        unit: ingredient.unit.trim(),
        userId: user?.$id as string,
        quantity: Number(ingredient.quantity),
        cost: Number(ingredient.cost),
        expires: ingredient.expires ? new Date(ingredient.expires) : new Date(),
      };
      const res = await createDocument("ingredients", payload);

      // if (res?.$id) Alert.alert("Ingredient added successfully");
    } catch (error) {
      console.error("Failed to add ingredient:", error);
      Alert.alert("Failed to add ingredient, please try again.");
    } finally {
      handleCloseSheet();
    }
  }, [ingredient, handleCloseSheet]);

  useFocusEffect(
    useCallback(() => {
      cleanInputFields();
      addInventorySheetRef.current?.close();
    }, [])
  );

  useEffect(() => {
    if (ingredient.unit === "piece") {
      onFormChange("stock", ingredient.quantity);
    }
  }, [ingredient.unit, ingredient.quantity]);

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

  if (loading) {
    return (
      // loading indicator
      <View
        className="items-center justify-center"
        style={{
          height: usableHeight - 100,
        }}
      >
        <ActivityIndicator size="large" color="blue" />
      </View>
    );
  }

  return (
    <View style={{flex: 1}}>
      {ingredients.length === 0 ? (
        <View
          className="items-center justify-center px-8"
          style={{height: usableHeight - 100}}
        >
          {/* Icon Container */}
          <View className="items-center justify-center w-24 h-24 mb-6 bg-gray-100 rounded-full">
            <Ionicons name="restaurant-outline" size={48} color="#9CA3AF" />
          </View>
          {/* Main Message */}
          <Text className="mb-2 text-xl font-semibold text-center text-gray-800">
            No Ingredients Yet
          </Text>
          {/* Subtitle */}
          <Text className="mb-8 text-base leading-6 text-center text-gray-500">
            Start building your pantry by adding your first ingredient
          </Text>
          {/* Add Button */}
          <Pressable
            onPress={handleOpenSheet}
            className="flex-row items-center px-6 py-3 bg-blue-200 rounded-lg"
          >
            <Ionicons name="add-circle-outline" size={20} color="blue" />
            <Text className="ml-2 text-base font-medium text-blue-600">
              Add Ingredient
            </Text>
          </Pressable>
          {/* Enhanced Tips Section */}
          {/* Enhanced Tips Section */}
          <View className="w-full p-4 mt-8 border rounded-lg bg-amber-50 border-amber-200">
            <View className="flex-row items-start gap-3">
              <View className="items-center justify-center w-8 h-8 rounded-full bg-amber-200">
                <Ionicons name="bulb-outline" size={16} color="#D97706" />
              </View>
              <View className="flex-1">
                <Text className="mb-1 text-sm font-semibold text-amber-900">
                  Pro Tip
                </Text>
                <Text className="text-sm leading-5 text-amber-800">
                  Keep track of expiration dates and quantities to reduce food
                  waste and save money on your grocery budget.
                </Text>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <>
          <View className="flex-row items-center justify-between p-4">
            {/* header */}
            <Text className="text-xl font-bold text-gray-900">Inventory</Text>
            <Pressable
              className="items-center justify-center rounded-full size-12 bg-emerald-500"
              onPress={handleOpenSheet}
            >
              {({pressed}) => (
                <Ionicons name="add" size={pressed ? 26 : 24} color="white" />
              )}
            </Pressable>
          </View>
          <FlatList
            data={ingredients}
            renderItem={({item}) => <InventoryCard ingredient={item} />}
            keyExtractor={(item) => item.$id}
            contentContainerStyle={{padding: 16, paddingBottom: 100}}
          />
        </>
      )}

      <BottomSheet
        ref={addInventorySheetRef}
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
          {/* Header */}
          <View className="flex-row items-center justify-between px-4 pb-4">
            <Text className="text-xl font-semibold text-gray-900">
              Add New Ingredient
            </Text>
            <TouchableOpacity
              onPress={handleCloseSheet}
              className="p-2 -mr-2"
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          {/* Form */}
          <View className="gap-5">
            <View className="gap-2">
              <Text className="text-sm font-medium text-gray-700">
                Ingredient Name
              </Text>
              <BottomSheetTextInput
                value={ingredient.name}
                onChangeText={(value) => onFormChange("name", value)}
                placeholder="Enter ingredients name"
                className="p-4 text-gray-900 border border-gray-200 bg-gray-50 rounded-xl"
                placeholderTextColor="#9ca3af"
              />
              {
                // Error message
                errors.name && (
                  <Text className="ml-1 text-xs font-medium text-red-500">
                    {errors.name}
                  </Text>
                )
              }
            </View>

            <View className="gap-2">
              <Text className="mb-2 text-sm font-medium text-gray-700">
                Unit
              </Text>
              <View className="flex-row border border-gray-200 bg-gray-50 rounded-xl">
                <BottomSheetTextInput
                  value={ingredient.quantity}
                  onChangeText={(value) => {
                    value = value.replace(/[^0-9]/g, "");
                    onFormChange("quantity", value);
                  }}
                  placeholder="Enter quantity"
                  className="flex-1 p-4 text-gray-900 border-r border-gray-200 "
                  placeholderTextColor="#9ca3af"
                  keyboardType="numeric"
                />
                <View
                  style={{
                    flexGrow: 2,
                  }}
                >
                  <Picker
                    selectedValue={ingredient.unit}
                    onValueChange={(value) => onFormChange("unit", value)}
                    style={{height: 55}}
                    itemStyle={{fontSize: 16}}
                  >
                    <Picker.Item label="Select Unit" value="" enabled={false} />
                    <Picker.Item label="Kilogram (kg)" value="kg" />
                    <Picker.Item label="Liter (L)" value="liter" />
                    <Picker.Item label="Gram (g)" value="gram" />
                    <Picker.Item label="Milliliter (ml)" value="milliliter" />
                    <Picker.Item label="Piece" value="piece" />
                  </Picker>
                </View>
              </View>
              {
                // Error message
                errors.unit && (
                  <Text className="ml-1 text-xs font-medium text-red-500">
                    {errors.unit}
                  </Text>
                )
              }
            </View>
            <View className="gap-2">
              <Text className="text-sm font-medium text-gray-700">
                Cost Per Unit
              </Text>
              <BottomSheetTextInput
                value={ingredient.cost}
                placeholder="Enter cost"
                className="p-4 text-gray-900 border border-gray-200 bg-gray-50 rounded-xl"
                placeholderTextColor="#9ca3af"
                keyboardType="numeric"
                onChangeText={(value) => {
                  value = value.replace(/[^0-9.]/g, "");
                  onFormChange("cost", value);
                }}
              />
              {
                // Error message
                errors.cost && (
                  <Text className="ml-1 text-xs font-medium text-red-500">
                    {errors.cost}
                  </Text>
                )
              }
            </View>
            <View className="gap-2">
              <Text className="text-sm font-medium text-gray-700">
                Current Stock
              </Text>
              <BottomSheetTextInput
                value={
                  ingredient.unit === "piece"
                    ? ingredient.quantity
                    : ingredient.stock
                }
                placeholder="Enter stock"
                className="p-4 text-gray-900 border border-gray-200 bg-gray-50 rounded-xl"
                editable={ingredient.unit !== "piece"}
                placeholderTextColor="#9ca3af"
                keyboardType="numeric"
                onChangeText={(value) => {
                  value = value.replace(/[^0-9.]/g, "");

                  onFormChange("stock", value);
                }}
              />
              {
                // Error message
                errors.stock && (
                  <Text className="ml-1 text-xs font-medium text-red-500">
                    {errors.stock}
                  </Text>
                )
              }
            </View>
            <View className="gap-2">
              <Text className="text-base font-medium text-gray-800">
                Expiry Date
              </Text>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setIsDatePickerOpen(true)}
                className="p-4 border border-gray-300 rounded-xl bg-gray-50"
              >
                <Text className="text-gray-900">
                  {ingredient.expires
                    ? ingredient.expires.toDateString()
                    : "Select a date"}
                </Text>
              </TouchableOpacity>

              {isDatePickerOpen && (
                <DateTimePicker
                  value={ingredient.expires || new Date()}
                  mode="date"
                  display="default"
                  minimumDate={new Date()}
                  onChange={(event, selectedDate) => {
                    setIsDatePickerOpen(false);
                    if (selectedDate) onFormChange("expires", selectedDate);
                  }}
                />
              )}
              {
                // Error message
                errors.expires && (
                  <Text className="ml-1 text-xs font-medium text-red-500">
                    {errors.expires}
                  </Text>
                )
              }
            </View>
            {/* Action Buttons */}
            <View className="gap-3">
              <TouchableOpacity
                onPress={handleAddIngredient}
                className="flex-1 py-4 bg-emerald-500 rounded-xl"
                activeOpacity={0.8}
              >
                <Text className="font-medium text-center text-white">
                  Add Ingredient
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
