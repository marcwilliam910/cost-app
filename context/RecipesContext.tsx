import {AppwriteRecipe} from "@/app/(tabs)/recipes";
import {
  createDocument,
  deleteDocument,
  getTableData,
  updateDocument,
} from "@/lib/services/databaseService";
import {subscribeUserRecipes} from "@/lib/services/recipesSubscriptionService";
import {createContext, useContext, useEffect, useState} from "react";
import {Models} from "react-native-appwrite";
import {useAuth} from "./AuthContext";

type RecipeContextType = {
  recipes: AppwriteRecipe[];
  loading: boolean;
  addRecipe: (data: any) => Promise<Models.Document>;
  deleteRecipe: (id: string) => Promise<void>;
  editRecipe: (id: string, data: any) => Promise<Models.Document>;
};

const RecipeContext = createContext<RecipeContextType | undefined>(undefined);

export default function RecipeContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [recipes, setRecipes] = useState<AppwriteRecipe[]>([]);
  const [loading, setLoading] = useState(true);

  const {user} = useAuth();

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    async function setupIngredientsSubscription() {
      try {
        setLoading(true);
        // Initial fetch
        const recipesRes = await getTableData("recipes", user?.$id as string);

        const recipes = recipesRes.map((doc) => ({
          $id: doc.$id,
          name: doc.name,
          servings: Number(doc.servings),
          targetProfit: Number(doc.targetProfit),
          ingredients: JSON.parse(doc.ingredients),
          userId: doc.userId,
          createdAt: new Date(doc.createdAt),
        }));

        setRecipes(recipes);

        // Subscribe
        unsubscribe = subscribeUserRecipes(user!.$id, (doc, event) => {
          setRecipes((prev) => {
            if (event === "create") return [...prev, doc];
            if (event === "update")
              return prev.map((ing) => (ing.$id === doc.$id ? doc : ing));
            if (event === "delete")
              return prev.filter((ing) => ing.$id !== doc.$id);
            return prev;
          });
        });
      } catch (error) {
        console.error("Error setting up recipes subscription:", error);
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
  }, [user?.$id]);

  const addRecipe = (data: any) => {
    return createDocument("recipes", {...data, userId: user?.$id});
  };

  const deleteRecipe = async (id: string) => {
    await deleteDocument("recipes", id);
  };

  const editRecipe = (id: string, data: AppwriteRecipe) => {
    return updateDocument("recipes", id, data);
  };

  return (
    <RecipeContext.Provider
      value={{recipes, loading, addRecipe, deleteRecipe, editRecipe}}
    >
      {children}
    </RecipeContext.Provider>
  );
}

export const useRecipes = () => {
  const context = useContext(RecipeContext);
  if (context === undefined) {
    throw new Error("useRecipes must be used within a RecipeContextProvider");
  }
  return context;
};
