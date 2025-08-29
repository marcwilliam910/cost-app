import {createDocument} from "@/lib/services/databaseService";
import Ionicons from "@expo/vector-icons/Ionicons";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import DateTimePicker from "@react-native-community/datetimepicker";
import {Picker} from "@react-native-picker/picker";
import {format} from "date-fns";
import {useCallback, useMemo, useRef, useState} from "react";
import {
  FlatList,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type AppwriteIngredient = {
  id: string;
  name: string;
  stock: number;
  unit: string;
  cost: number;
  expires: Date;
};

type Ingredient = {
  name: string;
  stock: string;
  unit: string;
  cost: string;
  expires: Date | null;
};

export default function Inventory() {
  const snapPoints = useMemo(() => ["50%", "80%"], []);
  const addInventorySheetRef = useRef<BottomSheet>(null);
  const [ingredients, setIngredients] = useState<AppwriteIngredient[]>([]);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [ingredient, setIngredient] = useState<Ingredient>({
    name: "",
    stock: "",
    unit: "",
    cost: "",
    expires: null,
  });

  const cleanInputFields = () => {
    setIngredient({name: "", stock: "", unit: "", cost: "", expires: null});
  };

  const onFormChange = (field: string, value: string | Date | null) => {
    setIngredient((prev) => ({...prev, [field]: value}));
  };

  const handleOpenSheet = useCallback(() => {
    addInventorySheetRef.current?.expand();
  }, []);

  const handleCloseSheet = useCallback(() => {
    addInventorySheetRef.current?.close();
    cleanInputFields();
  }, []);

  const handleAddIngredient = useCallback(async () => {
    try {
      if (!ingredient) alert("Please fill in all fields.");

      // Validate and convert
      const stock = Number(ingredient.stock);
      const cost = Number(ingredient.cost);

      if (isNaN(stock) || isNaN(cost)) {
        alert("Stock and Cost must be valid numbers.");
        return;
      }

      const payload: AppwriteIngredient = {
        id: "", // Appwrite will assign $id
        name: ingredient.name.trim(),
        stock,
        unit: ingredient.unit.trim(),
        cost,
        expires: ingredient.expires ? new Date(ingredient.expires) : new Date(),
      };

      const res = await createDocument("Ingredients", payload);

      if (res && res.$id) {
        alert("Ingredient added successfully");
      }
    } catch (error) {
      console.error("Failed to add ingredient:", error);
      alert("Failed to add ingredient, please try again.");
    } finally {
      handleCloseSheet();
    }
  }, [ingredient]);

  return (
    <View style={{flex: 1}}>
      <View className="flex-row items-center justify-between p-4">
        {/* header */}
        <Text className="text-xl font-bold text-gray-900">Inventory</Text>
        <TouchableOpacity
          className="items-center justify-center rounded-full size-12 bg-emerald-500"
          activeOpacity={0.7}
          onPress={handleOpenSheet}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>
      <FlatList
        data={ingredients}
        renderItem={({item}) => <InventoryCard ingredient={item} />}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{padding: 16, paddingBottom: 100}}
      />

      <BottomSheet
        ref={addInventorySheetRef}
        index={-1}
        // Add these props for better keyboard handling:
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        snapPoints={snapPoints}
        onClose={cleanInputFields}
        backgroundStyle={{backgroundColor: "white"}}
        handleIndicatorStyle={{backgroundColor: "#d1d5db"}}
        backdropComponent={({animatedIndex, style}) => (
          <BottomSheetBackdrop
            animatedIndex={animatedIndex}
            style={style}
            disappearsOnIndex={-1}
            appearsOnIndex={0}
            animatedPosition={animatedIndex}
          />
        )}
      >
        <BottomSheetScrollView
          className="flex-1 px-6 py-4 mb-20"
          contentContainerStyle={{
            paddingBottom: Platform.OS === "ios" ? 100 : 50,
          }}
          keyboardShouldPersistTaps="handled"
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
              <TextInput
                value={ingredient.name}
                onChangeText={(value) => onFormChange("name", value)}
                placeholder="Enter ingredients name"
                className="p-4 text-gray-900 border border-gray-200 bg-gray-50 rounded-xl"
                placeholderTextColor="#9ca3af"
              />
            </View>

            <View className="gap-2">
              <Text className="mb-2 text-sm font-medium text-gray-700">
                Unit
              </Text>
              <View className="overflow-hidden border border-gray-200 bg-gray-50 rounded-xl">
                <Picker
                  selectedValue={ingredient.unit}
                  onValueChange={(value) => onFormChange("unit", value)}
                  style={{
                    height: 55, // match TextInput height

                    fontSize: 10,
                  }}
                  itemStyle={{fontSize: 16}}
                >
                  <Picker.Item
                    label="Select Unit"
                    value={null}
                    enabled={false}
                  />
                  <Picker.Item label="Kilogram (kg)" value="kg" />
                  <Picker.Item label="Liter (L)" value="liter" />
                  <Picker.Item label="Gram (g)" value="gram" />
                  <Picker.Item label="Milliliter (ml)" value="milliliter" />
                  <Picker.Item label="Piece" value="piece" />
                </Picker>
              </View>
            </View>
            <View className="gap-2">
              <Text className="text-sm font-medium text-gray-700">
                Cost Per Unit
              </Text>
              <TextInput
                value={ingredient.cost}
                placeholder="Enter cost"
                className="p-4 text-gray-900 border border-gray-200 bg-gray-50 rounded-xl"
                placeholderTextColor="#9ca3af"
                keyboardType="numeric"
                onChangeText={(value) => onFormChange("cost", value)}
              />
            </View>
            <View className="gap-2">
              <Text className="text-sm font-medium text-gray-700">
                Current Stock
              </Text>
              <TextInput
                value={ingredient.stock}
                placeholder="Enter stock"
                className="p-4 text-gray-900 border border-gray-200 bg-gray-50 rounded-xl"
                placeholderTextColor="#9ca3af"
                keyboardType="numeric"
                onChangeText={(value) => onFormChange("stock", value)}
              />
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
                  onChange={(event, selectedDate) => {
                    setIsDatePickerOpen(false);
                    if (selectedDate) onFormChange("expires", selectedDate);
                  }}
                />
              )}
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

const InventoryCard = ({ingredient}: {ingredient: AppwriteIngredient}) => {
  const isExpiringSoon = false;
  return (
    <View className="gap-4 p-4 mb-4 bg-white rounded-xl">
      <View className="flex-row items-start justify-between">
        <View>
          <Text className="text-lg font-semibold text-gray-900">
            {ingredient.name}
          </Text>
          <Text className="text-sm text-gray-500">
            ₱{ingredient.cost.toFixed(2)} per kg
          </Text>
        </View>
        <View className="flex-row gap-3">
          <TouchableOpacity activeOpacity={0.7}>
            <Ionicons name="create-outline" size={16} color="#6b7280" />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.7}>
            <Ionicons name="trash-outline" size={16} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>

      <View className="flex-row items-center justify-between ">
        <Text className="text-gray-600">Stock: {ingredient.stock} kg</Text>
        <View className="flex-row items-center gap-1">
          {ingredient.stock < 5 ? (
            <>
              <Ionicons name="warning-outline" size={16} color="#f59e0b" />
              <Text className="text-[##f59e0b]">"Low stock"</Text>
            </>
          ) : (
            <Text className="text-gray-600">In stock</Text>
          )}
        </View>
      </View>

      <View className="flex-row items-center justify-between">
        <Text className="text-sm text-gray-600">
          Expires:{" "}
          {ingredient.expires
            ? format(ingredient.expires, "MMM dd, yyyy")
            : "N/A"}
        </Text>
        <View
          className={`${isExpiringSoon ? "bg-red-100" : "bg-green-100"} py-2 px-3 rounded-full`}
        >
          <Text
            className={`${isExpiringSoon ? "text-red-600" : "text-green-600"} font-semibold text-sm`}
          >
            {isExpiringSoon ? "Expires soon" : "Good"}
          </Text>
        </View>
      </View>
    </View>
  );
};
