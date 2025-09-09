import {AppwriteIngredient} from "@/app/(tabs)/inventory";
import {AppwriteRecipe} from "@/app/(tabs)/recipes";
import {
  createDocument,
  deleteDocument,
  getTableData,
  updateDocument,
} from "@/lib/services/databaseService";
import {subscribeUserIngredients} from "@/lib/services/ingredientsSubscriptionService";
import {createContext, useContext, useEffect, useState} from "react";
import {Models} from "react-native-appwrite";
import {useAuth} from "./AuthContext";

type ContextType = {
  ingredients: AppwriteIngredient[];
  addIngredient: (data: any) => Promise<Models.Document>;
  editIngredient: (id: string, data: any) => Promise<Models.Document>;
  deleteIngredient: (id: string, userId: string) => Promise<void>;
  loading: boolean;
};

const IngredientsContext = createContext<ContextType | undefined>(undefined);

export function IngredientsProvider({children}: {children: React.ReactNode}) {
  const [ingredients, setIngredients] = useState<AppwriteIngredient[]>([]);
  const [loading, setLoading] = useState(true);
  const {user} = useAuth();

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    async function setupIngredientsSubscription() {
      try {
        setLoading(true);
        // Initial fetch
        const ingredientsRes = await getTableData(
          "ingredients",
          user?.$id as string
        );

        const ingredients = ingredientsRes.map((doc) => ({
          $id: doc.$id,
          name: doc.name,
          stock: Number(doc.stock),
          unit: doc.unit,
          userId: doc.userId,
          quantity: Number(doc.quantity),
          cost: Number(doc.cost),
          expires: new Date(doc.expires), // convert to Date
        }));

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
  }, [user?.$id]);

  // ✅ Expose functions here
  function addIngredient(data: Omit<AppwriteIngredient, "$id">) {
    return createDocument("ingredients", {
      ...data,
      userId: user?.$id,
      notificationScheduled: false, // Initialize as false
    });
  }

  function editIngredient(id: string, data: Partial<AppwriteIngredient>) {
    return updateDocument("ingredients", id, data);
  }

  async function deleteIngredient(id: string, userId: string) {
    // delete the ingredient row
    await deleteDocument("ingredients", id);

    // get all recipes of the user
    const recipes = (await getTableData(
      "recipes",
      userId
    )) as unknown as AppwriteRecipe[];

    for (const recipe of recipes) {
      // parse ingredients if stored as string
      const ingredients =
        typeof recipe.ingredients === "string"
          ? JSON.parse(recipe.ingredients)
          : recipe.ingredients;

      if (ingredients[id] !== undefined) {
        delete ingredients[id];

        await updateDocument("recipes", recipe.$id, {
          ingredients: JSON.stringify(ingredients), // re-stringify for Appwrite
        });
      }
    }
  }

  return (
    <IngredientsContext.Provider
      value={{
        ingredients,
        addIngredient,
        deleteIngredient,
        loading,
        editIngredient,
      }}
    >
      {children}
    </IngredientsContext.Provider>
  );
}

export const useIngredients = () => {
  const context = useContext(IngredientsContext);
  if (context === undefined) {
    throw new Error(
      "useIngredients must be used within an IngredientsProvider"
    );
  }
  return context;
};
