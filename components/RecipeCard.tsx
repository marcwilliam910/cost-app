import {AppwriteRecipe} from "@/app/(tabs)/recipes";
import useRecipeCost from "@/app/hooks/useRecipe";
import {Text, View} from "react-native";
import RecipeCardSkeleton from "./skeletons/recipeCardSkeleton";

const RecipeCard = ({
  recipe,
  className,
}: {
  recipe: AppwriteRecipe;
  className?: string;
}) => {
  const {loading, error, totalCost, pricePerServing, totalAmount} =
    useRecipeCost(recipe);

  if (loading) return <RecipeCardSkeleton />;

  if (error) {
    return (
      <View className="p-4 mb-3 bg-red-100 rounded-lg">
        <Text className="text-red-600">Error: {error}</Text>
      </View>
    );
  }

  return (
    <View className={`p-4 mb-3 rounded-lg ${className}`}>
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1">
          <Text className="mb-1 text-base font-semibold text-gray-800">
            {recipe.name}
          </Text>
          <Text className="text-sm text-gray-500">
            {recipe.servings} serving{recipe.servings > 1 ? "s" : ""}
          </Text>
        </View>
        <Text className="text-base font-semibold text-teal-600">
          ₱{pricePerServing.toFixed(2)}/serving
        </Text>
      </View>

      <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
        <Text className="text-sm text-gray-500">
          Cost: ₱{totalCost.toFixed(2)}
        </Text>
        <Text className="text-sm font-medium text-gray-700">
          Total: ₱{totalAmount.toFixed(2)}
        </Text>
        {/* <Text className="text-sm font-medium text-gray-700">
          Profit: ₱{(totalAmount - totalCost).toFixed(2)}
        </Text> */}
      </View>
    </View>
  );
};

export default RecipeCard;
