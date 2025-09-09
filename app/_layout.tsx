import {AuthProvider} from "@/context/AuthContext";
import {IngredientsProvider} from "@/context/IngredientsContext";
import RecipeContextProvider from "@/context/RecipesContext";
import {Stack} from "expo-router";
import {StatusBar} from "react-native";
import FlashMessage from "react-native-flash-message";
import {GestureHandlerRootView} from "react-native-gesture-handler";
import "react-native-url-polyfill/auto";
import "../global.css";

export default function RootLayout() {
  return (
    <AuthProvider>
      <IngredientsProvider>
        <RecipeContextProvider>
          <GestureHandlerRootView>
            <Stack screenOptions={{headerShown: false}}>
              <Stack.Screen name="index" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="(auth)" />
            </Stack>
            <FlashMessage position="top" hideStatusBar={true} duration={5000} />
            <StatusBar barStyle="dark-content" backgroundColor="#fef2f2" />
          </GestureHandlerRootView>
        </RecipeContextProvider>
      </IngredientsProvider>
    </AuthProvider>
  );
}
