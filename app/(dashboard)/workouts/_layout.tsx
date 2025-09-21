import { Stack } from "expo-router";
import React from "react";

const WorkoutsLayout = () => {
  return (
    <Stack
      screenOptions={{
        animation: "slide_from_right",
        gestureEnabled: true,
        gestureDirection: "horizontal",
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
          title: "Workouts",
        }}
      />
      <Stack.Screen
        name="new"
        options={{
          headerShown: false,
          title: "Create Workout",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="[id]/index"
        options={{
          headerShown: false,
          title: "Edit Workout",
        }}
      />
      <Stack.Screen
        name="[id]/view"
        options={{
          headerShown: false,
          title: "Workout Details",
          presentation: "card",
        }}
      />
    </Stack>
  );
};

export default WorkoutsLayout;
