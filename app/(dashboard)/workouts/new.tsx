import React, { useState, useRef, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
  Animated,
  Alert,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { useLoader } from "@/context/LoaderContext";
import { createWorkout } from "@/services/workoutService";
import {
  Workout,
  Exercise,
  WorkoutCategory,
  WORKOUT_CATEGORIES,
  DIFFICULTY_LEVELS,
  MUSCLE_GROUPS,
  WORKOUT_TEMPLATES,
} from "@/types/workout";
import { LinearGradient } from "expo-linear-gradient";

const QuickExerciseAdd = ({
  onAddExercise,
  visible,
  onClose,
}: {
  onAddExercise: (exercise: Exercise) => void;
  visible: boolean;
  onClose: () => void;
}) => {
  const [exerciseName, setExerciseName] = useState("");
  const [sets, setSets] = useState("");
  const [reps, setReps] = useState("");
  const [weight, setWeight] = useState("");

  const handleAdd = () => {
    if (!exerciseName.trim()) return;

    const newExercise: Exercise = {
      id: Date.now().toString(),
      name: exerciseName,
      sets: parseInt(sets) || undefined,
      reps: parseInt(reps) || undefined,
      weight: parseFloat(weight) || undefined,
      completed: false,
    };

    onAddExercise(newExercise);

    // Reset form
    setExerciseName("");
    setSets("");
    setReps("");
    setWeight("");
    onClose();
  };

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
              <Text className="text-white text-xl font-bold">Add Exercise</Text>
              <TouchableOpacity onPress={handleAdd}>
                <Text className="text-white font-semibold">Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

        <View className="flex-1 px-6 pt-6">
          <View className="bg-white rounded-xl p-4 shadow-sm">
            <TextInput
              placeholder="Exercise name (e.g., Push-ups)"
              className="bg-gray-50 p-3 rounded-lg mb-4 text-gray-800"
              value={exerciseName}
              onChangeText={setExerciseName}
              autoFocus
            />

            <View className="flex-row space-x-3 mb-4">
              <View className="flex-1">
                <Text className="text-sm text-gray-600 mb-2">Sets</Text>
                <TextInput
                  placeholder="3"
                  keyboardType="numeric"
                  className="bg-gray-50 p-3 rounded-lg text-center"
                  value={sets}
                  onChangeText={setSets}
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm text-gray-600 mb-2">Reps</Text>
                <TextInput
                  placeholder="12"
                  keyboardType="numeric"
                  className="bg-gray-50 p-3 rounded-lg text-center"
                  value={reps}
                  onChangeText={setReps}
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm text-gray-600 mb-2">Weight (kg)</Text>
                <TextInput
                  placeholder="20"
                  keyboardType="numeric"
                  className="bg-gray-50 p-3 rounded-lg text-center"
                  value={weight}
                  onChangeText={setWeight}
                />
              </View>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const TemplateSelector = ({
  visible,
  onClose,
  onSelectTemplate,
}: {
  visible: boolean;
  onClose: () => void;
  onSelectTemplate: (template: any) => void;
}) => {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View className="flex-1 bg-gray-50">
        <LinearGradient colors={["#10B981", "#059669"]} className="pt-12 pb-6">
          <View className="px-6">
            <View className="flex-row items-center justify-between">
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close" size={24} color="white" />
              </TouchableOpacity>
              <Text className="text-white text-xl font-bold">
                Choose Template
              </Text>
              <View style={{ width: 24 }} />
            </View>
          </View>
        </LinearGradient>

        <ScrollView className="flex-1 px-6 pt-4">
          {WORKOUT_TEMPLATES.map((template) => {
            const category = WORKOUT_CATEGORIES.find(
              (cat) => cat.value === template.category
            );
            return (
              <TouchableOpacity
                key={template.id}
                className="bg-white rounded-xl p-4 mb-3 shadow-sm"
                onPress={() => onSelectTemplate(template)}
                activeOpacity={0.7}
              >
                <View className="flex-row items-start">
                  <LinearGradient
                    colors={[
                      category?.color || "#3B82F6",
                      (category?.color || "#3B82F6") + "CC",
                    ]}
                    className="p-3 rounded-lg mr-4"
                  >
                    <Ionicons
                      name={category?.icon as any}
                      size={20}
                      color="white"
                    />
                  </LinearGradient>
                  <View className="flex-1">
                    <Text className="font-semibold text-gray-800 mb-1">
                      {template.name}
                    </Text>
                    <Text className="text-sm text-gray-600 mb-2">
                      {template.description}
                    </Text>
                    <View className="flex-row flex-wrap">
                      <View className="bg-gray-100 px-2 py-1 rounded mr-2 mb-1">
                        <Text className="text-xs text-gray-700">
                          {template.exercises.length} exercises
                        </Text>
                      </View>
                      <View className="bg-gray-100 px-2 py-1 rounded mr-2 mb-1">
                        <Text className="text-xs text-gray-700">
                          {template.estimatedDuration} min
                        </Text>
                      </View>
                      <View className="bg-gray-100 px-2 py-1 rounded">
                        <Text className="text-xs text-gray-700 capitalize">
                          {template.difficulty}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
};

const NewWorkoutScreen = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { showLoader, hideLoader } = useLoader();

  const [workout, setWorkout] = useState<Partial<Workout>>({
    title: "",
    description: "",
    category: "strength",
    exercises: [],
    estimatedDuration: 30,
    difficulty: "beginner",
    targetMuscleGroups: [],
    completed: false,
    userId: user?.uid || "",
  });

  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleSubmit = async () => {
    if (!workout.title?.trim()) {
      Alert.alert("Missing Title", "Please enter a workout title");
      return;
    }

    if (!workout.exercises || workout.exercises.length === 0) {
      Alert.alert("No Exercises", "Please add at least one exercise");
      return;
    }

    try {
      showLoader();
      const workoutData = {
        ...workout,
        userId: user?.uid || "",
        createdAt: new Date(),
      } as Workout;

      await createWorkout(workoutData);
      router.back();
      Alert.alert("Success! 🎉", "Workout created successfully");
    } catch (error) {
      Alert.alert("Error", "Failed to create workout");
      console.error("Error creating workout:", error);
    } finally {
      hideLoader();
    }
  };

  const addExercise = (exercise: Exercise) => {
    setWorkout((prev) => ({
      ...prev,
      exercises: [...(prev.exercises || []), exercise],
    }));
  };

  const removeExercise = (index: number) => {
    setWorkout((prev) => ({
      ...prev,
      exercises: prev.exercises?.filter((_, i) => i !== index) || [],
    }));
  };

  const selectTemplate = (template: any) => {
    const exercises = template.exercises.map((ex: any, index: number) => ({
      ...ex,
      id: (Date.now() + index).toString(),
      completed: false,
    }));

    setWorkout((prev) => ({
      ...prev,
      title: template.name,
      description: template.description || "",
      category: template.category,
      exercises,
      estimatedDuration: template.estimatedDuration,
      difficulty: template.difficulty,
      targetMuscleGroups: template.targetMuscleGroups,
    }));
    setShowTemplates(false);
  };

  const toggleMuscleGroup = (muscleGroup: string) => {
    setWorkout((prev) => {
      const currentGroups = prev.targetMuscleGroups || [];
      const updatedGroups = currentGroups.includes(muscleGroup)
        ? currentGroups.filter((group) => group !== muscleGroup)
        : [...currentGroups, muscleGroup];

      return { ...prev, targetMuscleGroups: updatedGroups };
    });
  };

  return (
    <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 bg-gray-50"
      >
        {/* Header */}
        <LinearGradient
          colors={["#3B82F6", "#1E40AF"]}
          className="pt-12 pb-6 px-6"
        >
          <View className="flex-row items-center justify-between">
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-xl font-bold">New Workout</Text>
            <TouchableOpacity onPress={handleSubmit}>
              <Text className="text-white font-semibold">Create</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <ScrollView
          className="flex-1 px-6 pt-4"
          showsVerticalScrollIndicator={false}
        >
          {/* Quick Start Options */}
          <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
            <Text className="font-semibold text-gray-800 mb-3">
              Quick Start
            </Text>
            <View className="flex-row space-x-3">
              <TouchableOpacity
                className="flex-1 bg-green-50 border border-green-200 rounded-lg p-3 items-center"
                onPress={() => setShowTemplates(true)}
              >
                <Ionicons name="library-outline" size={24} color="#10B981" />
                <Text className="text-green-700 font-medium mt-1 text-sm">
                  Use Template
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 bg-blue-50 border border-blue-200 rounded-lg p-3 items-center"
                onPress={() => setShowQuickAdd(true)}
              >
                <Ionicons name="add-outline" size={24} color="#3B82F6" />
                <Text className="text-blue-700 font-medium mt-1 text-sm">
                  Start Fresh
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Basic Info */}
          <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
            <Text className="font-semibold text-gray-800 mb-3">
              Workout Details
            </Text>

            <TextInput
              placeholder="Workout name (e.g., Upper Body Strength)"
              className="bg-gray-50 p-3 rounded-lg mb-3 text-gray-800"
              value={workout.title}
              onChangeText={(text) =>
                setWorkout((prev) => ({ ...prev, title: text }))
              }
            />

            <TextInput
              placeholder="Description (optional)"
              multiline
              numberOfLines={2}
              className="bg-gray-50 p-3 rounded-lg mb-3 text-gray-800"
              value={workout.description}
              onChangeText={(text) =>
                setWorkout((prev) => ({ ...prev, description: text }))
              }
            />

            <View className="flex-row mb-3">
              <View className="flex-1 mr-2">
                <Text className="text-sm text-gray-600 mb-2">
                  Duration (min)
                </Text>
                <TextInput
                  keyboardType="numeric"
                  className="bg-gray-50 p-3 rounded-lg text-center"
                  value={workout.estimatedDuration?.toString()}
                  onChangeText={(text) =>
                    setWorkout((prev) => ({
                      ...prev,
                      estimatedDuration: parseInt(text) || 30,
                    }))
                  }
                />
              </View>
              <View className="flex-1 ml-2">
                <Text className="text-sm text-gray-600 mb-2">Difficulty</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View className="flex-row">
                    {DIFFICULTY_LEVELS.map((level) => (
                      <TouchableOpacity
                        key={level.value}
                        className={`px-3 py-2 rounded-lg mr-2 ${
                          workout.difficulty === level.value
                            ? "bg-blue-600"
                            : "bg-gray-100"
                        }`}
                        onPress={() =>
                          setWorkout((prev) => ({
                            ...prev,
                            difficulty: level.value,
                          }))
                        }
                      >
                        <Text
                          className={`text-sm font-medium ${
                            workout.difficulty === level.value
                              ? "text-white"
                              : "text-gray-700"
                          }`}
                        >
                          {level.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>
            </View>
          </View>

          {/* Category */}
          <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
            <Text className="font-semibold text-gray-800 mb-3">Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row">
                {WORKOUT_CATEGORIES.map((category) => (
                  <TouchableOpacity
                    key={category.value}
                    className={`mr-3 px-4 py-2 rounded-full flex-row items-center ${
                      workout.category === category.value
                        ? "bg-blue-600"
                        : "bg-gray-100"
                    }`}
                    onPress={() =>
                      setWorkout((prev) => ({
                        ...prev,
                        category: category.value,
                      }))
                    }
                  >
                    <Ionicons
                      name={category.icon as any}
                      size={16}
                      color={
                        workout.category === category.value
                          ? "white"
                          : category.color
                      }
                      style={{ marginRight: 4 }}
                    />
                    <Text
                      className={`font-medium ${
                        workout.category === category.value
                          ? "text-white"
                          : "text-gray-700"
                      }`}
                    >
                      {category.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Target Muscles */}
          <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
            <Text className="font-semibold text-gray-800 mb-3">
              Target Muscles
            </Text>
            <View className="flex-row flex-wrap">
              {MUSCLE_GROUPS.map((muscle) => (
                <TouchableOpacity
                  key={muscle}
                  className={`mr-2 mb-2 px-3 py-2 rounded-full ${
                    workout.targetMuscleGroups?.includes(muscle)
                      ? "bg-blue-600"
                      : "bg-gray-100"
                  }`}
                  onPress={() => toggleMuscleGroup(muscle)}
                >
                  <Text
                    className={`text-sm ${
                      workout.targetMuscleGroups?.includes(muscle)
                        ? "text-white"
                        : "text-gray-700"
                    }`}
                  >
                    {muscle}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Exercises */}
          <View className="bg-white rounded-xl p-4 mb-6 shadow-sm">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="font-semibold text-gray-800">
                Exercises ({workout.exercises?.length || 0})
              </Text>
              <TouchableOpacity
                className="bg-blue-50 p-2 rounded-lg"
                onPress={() => setShowQuickAdd(true)}
              >
                <Ionicons name="add" size={20} color="#3B82F6" />
              </TouchableOpacity>
            </View>

            {!workout.exercises || workout.exercises.length === 0 ? (
              <View className="py-8 items-center">
                <Ionicons name="barbell-outline" size={48} color="#9CA3AF" />
                <Text className="text-gray-500 mt-2 font-medium">
                  No exercises added yet
                </Text>
                <Text className="text-gray-400 text-sm">
                  Tap + to add your first exercise
                </Text>
              </View>
            ) : (
              workout.exercises.map((exercise, index) => (
                <View
                  key={exercise.id}
                  className="border border-gray-100 rounded-lg p-3 mb-2"
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text className="font-medium text-gray-800">
                        {exercise.name}
                      </Text>
                      <View className="flex-row mt-1">
                        {exercise.sets && exercise.reps && (
                          <Text className="text-xs text-gray-600 mr-3">
                            {exercise.sets} × {exercise.reps}
                          </Text>
                        )}
                        {exercise.weight && (
                          <Text className="text-xs text-gray-600 mr-3">
                            {exercise.weight}kg
                          </Text>
                        )}
                        {exercise.duration && (
                          <Text className="text-xs text-gray-600">
                            {Math.floor(exercise.duration / 60)}:
                            {(exercise.duration % 60)
                              .toString()
                              .padStart(2, "0")}
                          </Text>
                        )}
                      </View>
                    </View>
                    <TouchableOpacity
                      className="p-2 bg-red-50 rounded-lg"
                      onPress={() => removeExercise(index)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={16}
                        color="#EF4444"
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>

        {/* Modals */}
        <QuickExerciseAdd
          visible={showQuickAdd}
          onClose={() => setShowQuickAdd(false)}
          onAddExercise={addExercise}
        />

        <TemplateSelector
          visible={showTemplates}
          onClose={() => setShowTemplates(false)}
          onSelectTemplate={selectTemplate}
        />
      </KeyboardAvoidingView>
    </Animated.View>
  );
};

export default NewWorkoutScreen;
