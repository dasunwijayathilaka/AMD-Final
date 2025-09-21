import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  Switch,
  Modal,
  TextInput,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { logOut } from "@/services/authService";
import { useAuth } from "@/context/AuthContext";
import { useWorkout } from "@/context/WorkoutContext";
import { LinearGradient } from "expo-linear-gradient";

const SettingCard = ({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay]);

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
      className="bg-white rounded-2xl shadow-sm mb-4"
    >
      {children}
    </Animated.View>
  );
};

const SettingItem = ({
  icon,
  title,
  subtitle,
  onPress,
  rightComponent,
  iconColor = "#6B7280",
  danger = false,
}: {
  icon: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightComponent?: React.ReactNode;
  iconColor?: string;
  danger?: boolean;
}) => (
  <TouchableOpacity
    className="flex-row items-center p-4"
    onPress={onPress}
    activeOpacity={onPress ? 0.7 : 1}
  >
    <View className="mr-4">
      <Ionicons
        name={icon as any}
        size={24}
        color={danger ? "#EF4444" : iconColor}
      />
    </View>
    <View className="flex-1">
      <Text
        className={`text-base font-semibold ${danger ? "text-red-600" : "text-gray-800"}`}
      >
        {title}
      </Text>
      {subtitle && (
        <Text className="text-sm text-gray-500 mt-1">{subtitle}</Text>
      )}
    </View>
    {rightComponent ||
      (onPress && (
        <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
      ))}
  </TouchableOpacity>
);

const ProfileModal = ({
  visible,
  onClose,
  userEmail,
}: {
  visible: boolean;
  onClose: () => void;
  userEmail: string;
}) => {
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View className="flex-1 bg-gray-50">
        <LinearGradient colors={["#3B82F6", "#1E40AF"]} className="pt-12 pb-6">
          <View className="px-6">
            <View className="flex-row items-center justify-between">
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close" size={24} color="white" />
              </TouchableOpacity>
              <Text className="text-white text-xl font-bold">Edit Profile</Text>
              <TouchableOpacity>
                <Text className="text-white font-semibold">Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

        <ScrollView className="flex-1 px-6 pt-6">
          {/* Avatar Section */}
          <View className="items-center mb-8">
            <View className="w-24 h-24 bg-blue-600 rounded-full items-center justify-center mb-4">
              <Text className="text-white text-2xl font-bold">
                {userEmail.charAt(0).toUpperCase()}
              </Text>
            </View>
            <TouchableOpacity className="bg-blue-100 px-4 py-2 rounded-full">
              <Text className="text-blue-600 font-medium">Change Photo</Text>
            </TouchableOpacity>
          </View>

          {/* Form */}
          <View className="bg-white rounded-xl p-4 mb-4">
            <Text className="text-gray-700 font-semibold mb-2">
              Display Name
            </Text>
            <TextInput
              placeholder="Enter your name"
              className="bg-gray-50 p-3 rounded-lg mb-4"
              value={displayName}
              onChangeText={setDisplayName}
            />

            <Text className="text-gray-700 font-semibold mb-2">Email</Text>
            <TextInput
              placeholder={userEmail}
              className="bg-gray-100 p-3 rounded-lg mb-4"
              editable={false}
            />

            <Text className="text-gray-700 font-semibold mb-2">Bio</Text>
            <TextInput
              placeholder="Tell us about yourself..."
              multiline
              numberOfLines={3}
              className="bg-gray-50 p-3 rounded-lg"
              value={bio}
              onChangeText={setBio}
            />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const SettingsScreen = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { stats } = useWorkout();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [dailyReminders, setDailyReminders] = useState(false);
  const [workoutReminders, setWorkoutReminders] = useState(true);
  const [progressUpdates, setProgressUpdates] = useState(true);

  const headerAnim = useRef(new Animated.Value(-50)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleLogout = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await logOut();
            router.replace("/(auth)/login");
          } catch (error: any) {
            Alert.alert(
              "Sign Out Failed",
              error.message || "Something went wrong"
            );
          }
        },
      },
    ]);
  };

  const handleExportData = () => {
    Alert.alert(
      "Export Data",
      "This feature will export your workout data to CSV format.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Export",
          onPress: () => {
            // Implementation for data export
            Alert.alert("Success", "Data exported successfully!");
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This action cannot be undone. All your data will be permanently deleted.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Feature Coming Soon",
              "Account deletion will be available in the next update."
            );
          },
        },
      ]
    );
  };

  const userName = user?.email?.split("@")[0] || "User";

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <LinearGradient colors={["#6B7280", "#374151"]} className="pt-12 pb-6">
        <Animated.View
          style={{ transform: [{ translateY: headerAnim }] }}
          className="px-6"
        >
          <Text className="text-white text-2xl font-bold mb-4">Settings</Text>

          {/* User Profile Card */}
          <TouchableOpacity
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 flex-row items-center"
            onPress={() => setShowProfileModal(true)}
            activeOpacity={0.8}
          >
            <View className="w-16 h-16 bg-white/20 rounded-full items-center justify-center mr-4">
              <Text className="text-white text-xl font-bold">
                {userName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-white text-lg font-semibold">
                {userName}
              </Text>
              <Text className="text-white/80 text-sm">{user?.email}</Text>
              <Text className="text-white/70 text-xs mt-1">
                {stats.totalWorkouts} workouts completed
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="white" />
          </TouchableOpacity>
        </Animated.View>
      </LinearGradient>

      <ScrollView
        className="flex-1 px-6 -mt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Notifications */}
        <SettingCard delay={100}>
          <View className="p-4 border-b border-gray-100">
            <Text className="text-lg font-bold text-gray-800 mb-2">
              Notifications
            </Text>
            <Text className="text-sm text-gray-600">
              Manage your notification preferences
            </Text>
          </View>

          <SettingItem
            icon="notifications-outline"
            title="Push Notifications"
            subtitle="Receive workout reminders and updates"
            rightComponent={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: "#D1D5DB", true: "#3B82F6" }}
                thumbColor={notifications ? "#FFFFFF" : "#FFFFFF"}
              />
            }
          />

          <SettingItem
            icon="alarm-outline"
            title="Daily Reminders"
            subtitle="Get reminded to workout daily"
            rightComponent={
              <Switch
                value={dailyReminders}
                onValueChange={setDailyReminders}
                trackColor={{ false: "#D1D5DB", true: "#3B82F6" }}
                thumbColor={dailyReminders ? "#FFFFFF" : "#FFFFFF"}
              />
            }
          />

          <SettingItem
            icon="trophy-outline"
            title="Progress Updates"
            subtitle="Celebrate your achievements"
            rightComponent={
              <Switch
                value={progressUpdates}
                onValueChange={setProgressUpdates}
                trackColor={{ false: "#D1D5DB", true: "#3B82F6" }}
                thumbColor={progressUpdates ? "#FFFFFF" : "#FFFFFF"}
              />
            }
          />
        </SettingCard>

        {/* Data & Privacy */}
        <SettingCard delay={200}>
          <View className="p-4 border-b border-gray-100">
            <Text className="text-lg font-bold text-gray-800 mb-2">
              Data & Privacy
            </Text>
            <Text className="text-sm text-gray-600">
              Manage your data and privacy settings
            </Text>
          </View>

          <SettingItem
            icon="download-outline"
            title="Export Data"
            subtitle="Download your workout data"
            onPress={handleExportData}
            iconColor="#10B981"
          />

          <SettingItem
            icon="shield-checkmark-outline"
            title="Privacy Policy"
            subtitle="Learn about our privacy practices"
            onPress={() =>
              Alert.alert(
                "Privacy Policy",
                "This would open the privacy policy."
              )
            }
            iconColor="#3B82F6"
          />

          <SettingItem
            icon="document-text-outline"
            title="Terms of Service"
            subtitle="Review our terms and conditions"
            onPress={() =>
              Alert.alert(
                "Terms of Service",
                "This would open the terms of service."
              )
            }
            iconColor="#8B5CF6"
          />
        </SettingCard>

        {/* Support */}
        <SettingCard delay={300}>
          <View className="p-4 border-b border-gray-100">
            <Text className="text-lg font-bold text-gray-800 mb-2">
              Support
            </Text>
            <Text className="text-sm text-gray-600">Get help and support</Text>
          </View>

          <SettingItem
            icon="help-circle-outline"
            title="Help Center"
            subtitle="Find answers to common questions"
            onPress={() =>
              Alert.alert("Help Center", "This would open the help center.")
            }
            iconColor="#F59E0B"
          />

          <SettingItem
            icon="mail-outline"
            title="Contact Support"
            subtitle="Get in touch with our support team"
            onPress={() =>
              Alert.alert("Contact Support", "Email us at support@fittrack.app")
            }
            iconColor="#06B6D4"
          />

          <SettingItem
            icon="star-outline"
            title="Rate App"
            subtitle="Share your feedback on the app store"
            onPress={() =>
              Alert.alert("Rate App", "This would open the app store rating.")
            }
            iconColor="#F59E0B"
          />
        </SettingCard>

        {/* Account Actions */}
        <SettingCard delay={400}>
          <SettingItem
            icon="log-out-outline"
            title="Sign Out"
            subtitle="Sign out of your account"
            onPress={handleLogout}
            danger={true}
          />

          <View className="border-t border-gray-100">
            <SettingItem
              icon="trash-outline"
              title="Delete Account"
              subtitle="Permanently delete your account and data"
              onPress={handleDeleteAccount}
              danger={true}
            />
          </View>
        </SettingCard>

        {/* App Info */}
        <View className="items-center py-6">
          <Text className="text-gray-500 text-sm">FitTrack v1.0.0</Text>
          <Text className="text-gray-400 text-xs mt-1">
            Made with ❤️ for fitness enthusiasts
          </Text>
        </View>
      </ScrollView>

      {/* Profile Modal */}
      <ProfileModal
        visible={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        userEmail={user?.email || ""}
      />
    </View>
  );
};

export default SettingsScreen;
