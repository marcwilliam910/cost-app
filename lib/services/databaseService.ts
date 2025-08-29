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
