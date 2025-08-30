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
        <View className="items-center justify-center flex-1 bg-black/70">
          <View
            className="items-center p-8 mx-4 bg-white shadow-2xl rounded-3xl"
            style={{width: 340}}
          >
            <View
              className="flex items-center justify-center w-24 h-24 mx-auto mb-6 rounded-full shadow-lg"
              style={{backgroundColor: "#0ecc8f"}}
            >
              <View className="flex items-center justify-center w-20 h-20 bg-white rounded-full">
                <Ionicons name="person" size={32} color="#0ecc8f" />
              </View>
            </View>

            <View className="mb-8 text-center">
              <Text
                className="mb-2 text-2xl font-bold text-center text-gray-900"
                style={{letterSpacing: 0.5}}
              >
                {user?.name.toUpperCase()}
              </Text>
              <Text className="mb-3 text-base text-center text-gray-600">
                {user?.email}
              </Text>
              <View className="self-center px-4 py-2 bg-green-100 rounded-full">
                <Text className="text-sm font-semibold text-green-700">
                  {user?.businessName}
                </Text>
              </View>
            </View>

            <Pressable
              className="flex-row items-center justify-start w-full px-6 py-4 mb-3 border border-gray-200 bg-gray-50 rounded-xl"
              onPress={() => {
                /* handle edit profile */
              }}
              style={({pressed}) => ({
                backgroundColor: pressed ? "#f3f4f6" : "#f9fafb",
                transform: [{scale: pressed ? 0.98 : 1}],
              })}
            >
              <View className="flex items-center justify-center mr-3">
                <Ionicons name="create-outline" size={18} color="#3b82f6" />
              </View>
              <Text className="text-base font-semibold text-gray-800">
                Edit Profile
              </Text>
            </Pressable>

            <Pressable
              className="flex-row items-center justify-start w-full px-6 py-4 mb-6 border border-red-200 bg-red-50 rounded-xl"
              onPress={() => {
                logout();
                setModalVisible(false);
              }}
              style={({pressed}) => ({
                backgroundColor: pressed ? "#fef2f2" : "#fef2f2",
                transform: [{scale: pressed ? 0.98 : 1}],
              })}
            >
              {isLoading ? (
                <View className="flex-row items-center justify-center w-full">
                  <ActivityIndicator size="small" color="#dc2626" />
                  <Text className="ml-2 text-base font-semibold text-red-700">
                    Signing out...
                  </Text>
                </View>
              ) : (
                <>
                  <View className="flex items-center justify-center mr-3">
                    <Ionicons
                      name="log-out-outline"
                      size={18}
                      color="#dc2626"
                    />
                  </View>
                  <Text className="text-base font-semibold text-red-700">
                    Sign Out
                  </Text>
                </>
              )}
            </Pressable>

            <Pressable
              onPress={() => setModalVisible(false)}
              className="px-6 py-3 rounded-lg"
              style={({pressed}) => ({
                backgroundColor: pressed ? "#f3f4f6" : "transparent",
              })}
            >
              {({pressed}) => (
                <Text
                  className={`text-base font-bold text-gray-500 ${pressed ? "underline" : ""}`}
                >
                  Close
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default Header;
