import React, { useState, useRef, useEffect } from "react";
import {
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  Animated,
  Dimensions,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useWorkout } from "@/context/WorkoutContext";
import { useLoader } from "@/context/LoaderContext";
import { deleteWorkout, duplicateWorkout } from "@/services/workoutService";
import { useAuth } from "@/context/AuthContext";
import { WORKOUT_CATEGORIES, WorkoutCategory } from "@/types/workout";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");

const CategoryFilter = ({
  selectedCategory,
  onSelectCategory,
}: {
  selectedCategory: WorkoutCategory | "all";
  onSelectCategory: (category: WorkoutCategory | "all") => void;
}) => {
  const scrollViewRef = useRef<ScrollView>(null);

  return (
    <View className="mb-6">
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24 }}
      >
        <TouchableOpacity
          className={`px-4 py-2 rounded-full mr-3 ${
            selectedCategory === "all" ? "bg-blue-600" : "bg-gray-200"
          }`}
          onPress={() => onSelectCategory("all")}
        >
          <Text
            className={`font-semibold ${
              selectedCategory === "all" ? "text-white" : "text-gray-700"
            }`}
          >
            All
          </Text>
        </TouchableOpacity>
        {WORKOUT_CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category.value}
            className={`px-4 py-2 rounded-full mr-3 flex-row items-center ${
              selectedCategory === category.value
                ? "bg-blue-600"
                : "bg-gray-200"
            }`}
            onPress={() => onSelectCategory(category.value)}
          >
            <Ionicons
              name={category.icon as any}
              size={16}
              color={
                selectedCategory === category.value ? "white" : category.color
              }
              style={{ marginRight: 4 }}
            />
            <Text
              className={`font-semibold ${
                selectedCategory === category.value
                  ? "text-white"
                  : "text-gray-700"
              }`}
            >
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const WorkoutCard = ({
  workout,
  onEdit,
  onDelete,
  onDuplicate,
  onView,
  delay,
}: {
  workout: any;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onView: () => void;
  delay: number;
}) => {
  const category = WORKOUT_CATEGORIES.find(
    (cat) => cat.value === workout.category
  );
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay]);

  const completedExercises = workout.exercises.filter(
    (ex: any) => ex.completed
  ).length;
  const progressPercentage =
    (completedExercises / workout.exercises.length) * 100;

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
    >
      <TouchableOpacity
        className="bg-white rounded-2xl mb-4 shadow-lg"
        onPress={onView}
        activeOpacity={0.9}
      >
        <View className="p-5">
          {/* Header */}
          <View className="flex-row items-start justify-between mb-3">
            <View className="flex-1">
              <View className="flex-row items-center mb-2">
                <LinearGradient
                  colors={[
                    category?.color || "#3B82F6",
                    (category?.color || "#3B82F6") + "CC",
                  ]}
                  className="p-2 rounded-lg mr-3"
                >
                  <Ionicons
                    name={category?.icon as any}
                    size={18}
                    color="white"
                  />
                </LinearGradient>
                <View className="flex-1">
                  <Text className="text-lg font-bold text-gray-800">
                    {workout.title}
                  </Text>
                  <Text className="text-sm text-gray-600 capitalize">
                    {workout.difficulty} • {workout.estimatedDuration} min
                  </Text>
                </View>
              </View>
            </View>

            {workout.completed && (
              <View className="bg-green-100 px-3 py-1 rounded-full">
                <Text className="text-green-700 text-xs font-semibold">
                  Completed
                </Text>
              </View>
            )}
          </View>

          {/* Description */}
          {workout.description && (
            <Text className="text-gray-600 mb-3 leading-5">
              {workout.description}
            </Text>
          )}

          {/* Progress Bar */}
          <View className="mb-4">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-sm text-gray-600">
                Progress ({completedExercises}/{workout.exercises.length})
              </Text>
              <Text className="text-sm font-semibold text-blue-600">
                {Math.round(progressPercentage)}%
              </Text>
            </View>
            <View className="h-2 bg-gray-200 rounded-full">
              <View
                className="h-2 bg-blue-600 rounded-full"
                style={{ width: `${progressPercentage}%` }}
              />
            </View>
          </View>

          {/* Muscle Groups */}
          <View className="flex-row flex-wrap mb-4">
            {workout.targetMuscleGroups
              .slice(0, 3)
              .map((muscle: string, index: number) => (
                <View
                  key={index}
                  className="bg-gray-100 px-2 py-1 rounded-md mr-2 mb-1"
                >
                  <Text className="text-xs text-gray-700">{muscle}</Text>
                </View>
              ))}
            {workout.targetMuscleGroups.length > 3 && (
              <View className="bg-gray-100 px-2 py-1 rounded-md">
                <Text className="text-xs text-gray-700">
                  +{workout.targetMuscleGroups.length - 3}
                </Text>
              </View>
            )}
          </View>

          {/* Action Buttons */}
          <View className="flex-row justify-between pt-3 border-t border-gray-100">
            <TouchableOpacity
              className="flex-row items-center px-3 py-2 bg-blue-50 rounded-lg"
              onPress={onEdit}
            >
              <MaterialIcons name="edit" size={16} color="#3B82F6" />
              <Text className="ml-2 text-blue-600 font-medium text-sm">
                Edit
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center px-3 py-2 bg-green-50 rounded-lg"
              onPress={onDuplicate}
            >
              <MaterialIcons name="content-copy" size={16} color="#10B981" />
              <Text className="ml-2 text-green-600 font-medium text-sm">
                Duplicate
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center px-3 py-2 bg-red-50 rounded-lg"
              onPress={onDelete}
            >
              <MaterialIcons name="delete-outline" size={16} color="#EF4444" />
              <Text className="ml-2 text-red-600 font-medium text-sm">
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const WorkoutsScreen = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const { workouts, selectedCategory, setSelectedCategory, loading } =
    useWorkout();
  const { showLoader, hideLoader } = useLoader();
  const { user } = useAuth();
  const headerAnim = useRef(new Animated.Value(-50)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const filteredWorkouts = workouts.filter((workout) => {
    const matchesSearch =
      workout.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      workout.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || workout.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (id: string) => {
    Alert.alert(
      "Delete Workout",
      "Are you sure you want to delete this workout? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              showLoader();
              await deleteWorkout(id);
              Alert.alert("Success", "Workout deleted successfully");
            } catch (error) {
              console.error("Error deleting workout:", error);
              Alert.alert("Error", "Failed to delete workout");
            } finally {
              hideLoader();
            }
          },
        },
      ]
    );
  };

  const handleDuplicate = async (id: string) => {
    try {
      showLoader();
      await duplicateWorkout(id, user?.uid || "");
      Alert.alert("Success", "Workout duplicated successfully");
    } catch (error) {
      console.error("Error duplicating workout:", error);
      Alert.alert("Error", "Failed to duplicate workout");
    } finally {
      hideLoader();
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <LinearGradient colors={["#3B82F6", "#1E40AF"]} className="pt-12 pb-6">
        <Animated.View
          style={{ transform: [{ translateY: headerAnim }] }}
          className="px-6"
        >
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-white text-2xl font-bold">My Workouts</Text>
            <TouchableOpacity
              className="bg-white/20 p-2 rounded-full"
              onPress={() => router.push("/(dashboard)/workouts/new")}
            >
              <Ionicons name="add" size={24} color="white" />
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <View className="bg-white/10 rounded-xl p-3 flex-row items-center">
            <Ionicons name="search-outline" size={20} color="white" />
            <TextInput
              placeholder="Search workouts..."
              placeholderTextColor="rgba(255,255,255,0.7)"
              className="flex-1 ml-3 text-white"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </Animated.View>
      </LinearGradient>

      {/* Category Filter */}
      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* Workouts List */}
      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {loading ? (
          <View className="flex-1 justify-center items-center py-20">
            <Text className="text-gray-500">Loading workouts...</Text>
          </View>
        ) : filteredWorkouts.length === 0 ? (
          <View className="flex-1 justify-center items-center py-20">
            <Ionicons name="barbell-outline" size={64} color="#9CA3AF" />
            <Text className="text-gray-500 text-lg font-medium mt-4 mb-2">
              {searchQuery || selectedCategory !== "all"
                ? "No matching workouts found"
                : "No workouts yet"}
            </Text>
            <Text className="text-gray-400 text-center mb-6">
              {searchQuery || selectedCategory !== "all"
                ? "Try adjusting your search or filters"
                : "Create your first workout to get started!"}
            </Text>
            {!searchQuery && selectedCategory === "all" && (
              <TouchableOpacity
                className="bg-blue-600 px-6 py-3 rounded-xl"
                onPress={() => router.push("/(dashboard)/workouts/new")}
              >
                <Text className="text-white font-semibold">Create Workout</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredWorkouts.map((workout, index) => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              delay={index * 100}
              onEdit={() => router.push(`/(dashboard)/workouts/${workout.id}`)}
              onDelete={() => handleDelete(workout.id || "")}
              onDuplicate={() => handleDuplicate(workout.id || "")}
              onView={() =>
                router.push(`/(dashboard)/workouts/${workout.id}/view`)
              }
            />
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default WorkoutsScreen;
