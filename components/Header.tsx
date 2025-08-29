import {useAuth} from "@/context/AuthContext";
import {Ionicons} from "@expo/vector-icons";
import {Image} from "expo-image";
import React, {useState} from "react";
import {ActivityIndicator, Modal, Pressable, Text, View} from "react-native";

const Header = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const {user, logout, isLoading} = useAuth();
  return (
    <>
      {/* Fixed Header */}
      <View className="flex-row items-center justify-between p-3 pl-1 border-b border-gray-300">
        <View className="flex-row items-center">
          <Image
            source={require("../assets/logo.png")}
            style={{width: 55, height: 50}}
            contentFit="contain"
          />
          <View>
            <Text className="text-lg font-bold">Grow a Business</Text>
            <Text className="text-xs text-gray-500">
              Track • Control • Grow
            </Text>
          </View>
        </View>

        <Pressable
          className="items-center justify-center size-11 bg-gray-200 rounded-[999]"
          onPress={() => setModalVisible(true)}
        >
          {({pressed}) => (
            <Ionicons
              name="person-outline"
              size={20}
              color={pressed ? "#10b981" : "#6b7280"}
            />
          )}
        </Pressable>
      </View>
      <Modal
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
        transparent
        animationType="fade"
        statusBarTranslucent={true}
      >
        <View className="items-center justify-center flex-1 bg-black/80">
          <View className="items-center p-6 bg-white w-80 rounded-2xl">
            {/* User Avatar */}
            <View className="items-center justify-center w-16 h-16 mb-4 bg-green-400 rounded-full">
              <Ionicons name="person-outline" size={24} color="white" />
            </View>

            {/* User Info */}
            <Text className="mb-1 text-xl font-semibold">
              {user?.name.toUpperCase()}
            </Text>
            <Text className="mb-1 text-gray-600">{user?.email}</Text>
            <Text className="mb-4 font-semibold text-green-700">
              {user?.businessName}
            </Text>

            {/* Edit Profile Button */}
            <Pressable
              className="flex-row items-center w-full px-4 py-3 mb-2 rounded-lg bg-gray-50"
              onPress={() => {
                /* handle edit profile */
              }}
            >
              <Ionicons name="create-outline" size={18} color="#374151" />
              <Text className="ml-2 font-medium text-gray-700">
                Edit Profile
              </Text>
            </Pressable>

            {/* Sign Out Button */}
            <Pressable
              className="flex-row items-center w-full px-4 py-3 mb-2 rounded-lg bg-red-50"
              onPress={() => {
                logout();
                setModalVisible(false);
              }}
            >
              {isLoading ? (
                <View className="items-center w-full">
                  <ActivityIndicator size="small" color="#b91c1c" />
                </View>
              ) : (
                <>
                  <Ionicons name="log-out-outline" size={18} color="#b91c1c" />
                  <Text className="ml-2 font-medium text-red-700">
                    Sign Out
                  </Text>
                </>
              )}
            </Pressable>

            {/* Close Button */}
            <Pressable onPress={() => setModalVisible(false)} className="mt-10">
              <Text className="text-gray-700">Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default Header;
