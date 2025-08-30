import {AuthProvider} from "@/context/AuthContext";
import {Stack} from "expo-router";
import {GestureHandlerRootView} from "react-native-gesture-handler";
import "react-native-url-polyfill/auto";
import "../global.css";

export default function RootLayout() {
  return (
    <AuthProvider>
      <GestureHandlerRootView>
        <Stack screenOptions={{headerShown: false}}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(auth)" />
        </Stack>
      </GestureHandlerRootView>
    </AuthProvider>
  );
}
