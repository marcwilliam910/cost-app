import {AuthProvider} from "@/context/AuthContext";
import {IngredientsProvider} from "@/context/IngredientsContext";
import {Stack} from "expo-router";
import {GestureHandlerRootView} from "react-native-gesture-handler";
import "react-native-url-polyfill/auto";
import "../global.css";

export default function RootLayout() {
  return (
    <AuthProvider>
      <IngredientsProvider>
        <GestureHandlerRootView>
          <Stack screenOptions={{headerShown: false}}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="(auth)" />
          </Stack>
        </GestureHandlerRootView>
      </IngredientsProvider>
    </AuthProvider>
  );
}
