import {useAuth} from "@/context/AuthContext";
import * as Notifications from "expo-notifications";
import {Redirect, router} from "expo-router";
import {useEffect, useRef} from "react";
import {ActivityIndicator, View} from "react-native";
import NotificationService from "../lib/services/notificationService";

export default function Index() {
  const {user, isLoading} = useAuth();
  const notificationListener = useRef<Notifications.EventSubscription | null>(
    null
  );
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    // Register for push notifications
    NotificationService.registerForPushNotifications();

    // Listen for incoming notifications
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        console.log("Notification received:", notification);
      });

    // Listen for user tapping notifications
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data;
        if (data.type === "expiration_alert") {
          router.push("/(tabs)/inventory");
        }
      });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  if (isLoading) {
    return (
      <View className="items-center justify-center flex-1 bg-white">
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return <Redirect href={user ? "/(tabs)" : "/(auth)/login"} />;
}
