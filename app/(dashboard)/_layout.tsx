import { MaterialIcons, Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";

const tabs = [
  {
    label: "Home",
    name: "home",
    iosIcon: "home-outline",
    androidIcon: "home",
    color: "#3B82F6",
  },
  {
    label: "Workouts",
    name: "workouts",
    iosIcon: "barbell-outline",
    androidIcon: "fitness-center",
    color: "#10B981",
  },
  {
    label: "Progress",
    name: "progress",
    iosIcon: "trending-up-outline",
    androidIcon: "trending-up",
    color: "#8B5CF6",
  },
  {
    label: "Settings",
    name: "settings",
    iosIcon: "settings-outline",
    androidIcon: "settings",
    color: "#6B7280",
  },
] as const;

const DashBoardLayout = () => {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#3B82F6",
        tabBarInactiveTintColor: "#9CA3AF",
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "white",
          borderTopWidth: 1,
          borderTopColor: "#E5E7EB",
          paddingTop: 8,
          paddingBottom: Platform.OS === "ios" ? 25 : 8,
          height: Platform.OS === "ios" ? 85 : 65,
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: -2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
          marginTop: 4,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
      }}
    >
      {tabs.map(({ name, iosIcon, androidIcon, label, color }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: label,
            tabBarIcon: ({ focused, size }) => {
              const iconName = Platform.OS === "ios" ? iosIcon : androidIcon;
              const IconComponent =
                Platform.OS === "ios" ? Ionicons : MaterialIcons;

              return (
                <IconComponent
                  name={iconName as any}
                  color={focused ? color : "#9CA3AF"}
                  size={focused ? size + 2 : size}
                />
              );
            },
            tabBarActiveTintColor: color,
          }}
        />
      ))}
    </Tabs>
  );
};

export default DashBoardLayout;
