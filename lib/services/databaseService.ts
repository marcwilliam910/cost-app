import {AppwriteIngredient} from "@/app/(tabs)/inventory";
import {Query} from "react-native-appwrite";
import {appwriteConfig, databases, ID} from "../appwrite";

export const createDocument = async (
  collectionId: string,
  data: Record<string, unknown>
) => {
  return await databases.createDocument({
    databaseId: appwriteConfig.databaseId,
    collectionId: collectionId,
    documentId: ID.unique(),
    data,
  });
};

export async function getTableData(
  collectionId: string,
  userId: string
): Promise<AppwriteIngredient[]> {
  const res = await databases.listDocuments(
    appwriteConfig.databaseId,
    collectionId,
    [Query.equal("userId", userId)]
  );

  return res.documents.map((doc) => ({
    id: doc.$id,
    name: doc.name,
    stock: Number(doc.stock),
    unit: doc.unit,
    userId: doc.userId,
    quantity: Number(doc.quantity),
    cost: Number(doc.cost),
    expires: new Date(doc.expires), // convert to Date
  }));
}
