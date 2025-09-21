import React, { useEffect, useState, useRef } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
  Animated,
  Switch,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { useLoader } from "@/context/LoaderContext";
import {
  createWorkout,
  getWorkout,
  updateWorkout,
} from "@/services/workoutService";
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

const ExerciseForm = ({
  exercise,
  onUpdate,
  onDelete,
}: {
  exercise: Exercise;
  onUpdate: (exercise: Exercise) => void;
  onDelete: () => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const animatedHeight = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedHeight, {
      toValue: isExpanded ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isExpanded]);

  const updateField = (field: keyof Exercise, value: any) => {
    onUpdate({ ...exercise, [field]: value });
  };

  return (
    <View className="bg-white rounded-xl mb-3 shadow-sm">
      <TouchableOpacity
        className="p-4 flex-row items-center justify-between"
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
      >
        <View className="flex-1">
          <Text className="font-semibold text-gray-800">{exercise.name}</Text>
          <Text className="text-sm text-gray-500 mt-1">
            {exercise.sets &&
              exercise.reps &&
              `${exercise.sets} sets × ${exercise.reps} reps`}
            {exercise.duration &&
              `${Math.floor(exercise.duration / 60)}:${(exercise.duration % 60).toString().padStart(2, "0")}`}
            {exercise.weight && ` • ${exercise.weight}kg`}
          </Text>
        </View>
        <View className="flex-row items-center">
          {exercise.completed && (
            <Ionicons
              name="checkmark-circle"
              size={20}
              color="#10B981"
              style={{ marginRight: 8 }}
            />
          )}
          <Ionicons
            name={isExpanded ? "chevron-up" : "chevron-down"}
            size={20}
            color="#6B7280"
          />
        </View>
      </TouchableOpacity>

      <Animated.View
        style={{
          maxHeight: animatedHeight.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 300],
          }),
          opacity: animatedHeight,
        }}
      >
        <View className="px-4 pb-4 border-t border-gray-100">
          <View className="flex-row items-center justify-between mb-4 mt-3">
            <Text className="font-medium text-gray-700">Exercise Details</Text>
            <TouchableOpacity
              className="p-2 bg-red-50 rounded-lg"
              onPress={onDelete}
            >
              <Ionicons name="trash-outline" size={16} color="#EF4444" />
            </TouchableOpacity>
          </View>

          <TextInput
            placeholder="Exercise name"
            className="bg-gray-50 p-3 rounded-lg mb-3 text-gray-800"
            value={exercise.name}
            onChangeText={(text) => updateField("name", text)}
          />

          <View className="flex-row mb-3">
            <View className="flex-1 mr-2">
              <Text className="text-sm text-gray-600 mb-2">Sets</Text>
              <TextInput
                placeholder="Sets"
                keyboardType="numeric"
                className="bg-gray-50 p-3 rounded-lg text-center"
                value={exercise.sets?.toString() || ""}
                onChangeText={(text) =>
                  updateField("sets", parseInt(text) || 0)
                }
              />
            </View>
            <View className="flex-1 mx-1">
              <Text className="text-sm text-gray-600 mb-2">Reps</Text>
              <TextInput
                placeholder="Reps"
                keyboardType="numeric"
                className="bg-gray-50 p-3 rounded-lg text-center"
                value={exercise.reps?.toString() || ""}
                onChangeText={(text) =>
                  updateField("reps", parseInt(text) || 0)
                }
              />
            </View>
            <View className="flex-1 ml-2">
              <Text className="text-sm text-gray-600 mb-2">Weight (kg)</Text>
              <TextInput
                placeholder="Weight"
                keyboardType="numeric"
                className="bg-gray-50 p-3 rounded-lg text-center"
                value={exercise.weight?.toString() || ""}
                onChangeText={(text) =>
                  updateField("weight", parseFloat(text) || 0)
                }
              />
            </View>
          </View>

          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-sm text-gray-600">Duration (seconds)</Text>
            <TextInput
              placeholder="0"
              keyboardType="numeric"
              className="bg-gray-50 p-3 rounded-lg text-center w-24"
              value={exercise.duration?.toString() || ""}
              onChangeText={(text) =>
                updateField("duration", parseInt(text) || 0)
              }
            />
          </View>

          <TextInput
            placeholder="Exercise notes (optional)"
            multiline
            numberOfLines={2}
            className="bg-gray-50 p-3 rounded-lg text-gray-800"
            value={exercise.notes || ""}
            onChangeText={(text) => updateField("notes", text)}
          />
        </View>
      </Animated.View>
    </View>
  );
};

const TemplateModal = ({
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
        <View className="bg-white px-6 pt-12 pb-6 shadow-sm">
          <View className="flex-row items-center justify-between">
            <Text className="text-xl font-bold text-gray-800">
              Choose Template
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView className="flex-1 px-6">
          {WORKOUT_TEMPLATES.map((template) => {
            const category = WORKOUT_CATEGORIES.find(
              (cat) => cat.value === template.category
            );
            return (
              <TouchableOpacity
                key={template.id}
                className="bg-white rounded-xl p-4 mb-3 shadow-sm"
                onPress={() => onSelectTemplate(template)}
              >
                <View className="flex-row items-start">
                  <View
                    style={{ backgroundColor: category?.color + "20" }}
                    className="p-3 rounded-lg mr-4"
                  >
                    <Ionicons
                      name={category?.icon as any}
                      size={20}
                      color={category?.color}
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="font-semibold text-gray-800 mb-1">
                      {template.name}
                    </Text>
                    <Text className="text-sm text-gray-600 mb-2">
                      {template.description}
                    </Text>
                    <View className="flex-row flex-wrap">
                      <Text className="text-xs bg-gray-100 px-2 py-1 rounded mr-2 mb-1">
                        {template.exercises.length} exercises
                      </Text>
                      <Text className="text-xs bg-gray-100 px-2 py-1 rounded mr-2 mb-1">
                        {template.estimatedDuration} min
                      </Text>
                      <Text className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {template.difficulty}
                      </Text>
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

const WorkoutFormScreen = () => {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isNew = !id || id === "new";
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

  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (!isNew && id) {
      loadWorkout();
    }
  }, [id]);

  const loadWorkout = async () => {
    try {
      showLoader();
      const workoutData = await getWorkout(id!);
      if (workoutData) {
        setWorkout(workoutData);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to load workout");
    } finally {
      hideLoader();
    }
  };

  const handleSubmit = async () => {
    if (!workout.title?.trim()) {
      Alert.alert("Validation Error", "Please enter a workout title");
      return;
    }

    if (!workout.exercises || workout.exercises.length === 0) {
      Alert.alert("Validation Error", "Please add at least one exercise");
      return;
    }

    try {
      showLoader();
      const workoutData = {
        ...workout,
        userId: user?.uid || "",
        createdAt: workout.createdAt || new Date(),
      } as Workout;

      if (isNew) {
        await createWorkout(workoutData);
      } else {
        await updateWorkout(id!, workoutData);
      }

      router.back();
      Alert.alert(
        "Success",
        `Workout ${isNew ? "created" : "updated"} successfully`
      );
    } catch (error) {
      Alert.alert("Error", `Failed to ${isNew ? "create" : "update"} workout`);
    } finally {
      hideLoader();
    }
  };

  const addExercise = () => {
    const newExercise: Exercise = {
      id: Date.now().toString(),
      name: "",
      completed: false,
    };
    setWorkout((prev) => ({
      ...prev,
      exercises: [...(prev.exercises || []), newExercise],
    }));
  };

  const updateExercise = (index: number, updatedExercise: Exercise) => {
    setWorkout((prev) => ({
      ...prev,
      exercises:
        prev.exercises?.map((ex, i) => (i === index ? updatedExercise : ex)) ||
        [],
    }));
  };

  const deleteExercise = (index: number) => {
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
    setShowTemplateModal(false);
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
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-xl font-bold">
              {isNew ? "Create Workout" : "Edit Workout"}
            </Text>
            <TouchableOpacity onPress={handleSubmit}>
              <Text className="text-white font-semibold">Save</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <ScrollView
          className="flex-1 px-6 pt-4"
          showsVerticalScrollIndicator={false}
        >
          {/* Basic Info */}
          <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
            <Text className="font-semibold text-gray-800 mb-3">
              Basic Information
            </Text>

            <TextInput
              placeholder="Workout title"
              className="bg-gray-50 p-3 rounded-lg mb-3 text-gray-800"
              value={workout.title}
              onChangeText={(text) =>
                setWorkout((prev) => ({ ...prev, title: text }))
              }
            />

            <TextInput
              placeholder="Description (optional)"
              multiline
              numberOfLines={3}
              className="bg-gray-50 p-3 rounded-lg mb-3 text-gray-800"
              value={workout.description}
              onChangeText={(text) =>
                setWorkout((prev) => ({ ...prev, description: text }))
              }
            />

            <View className="flex-row justify-between mb-3">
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
                      estimatedDuration: parseInt(text) || 0,
                    }))
                  }
                />
              </View>
              <View className="flex-1 ml-2">
                <Text className="text-sm text-gray-600 mb-2">Difficulty</Text>
                <View className="bg-gray-50 rounded-lg">
                  {DIFFICULTY_LEVELS.map((level) => (
                    <TouchableOpacity
                      key={level.value}
                      className={`p-3 ${workout.difficulty === level.value ? "bg-blue-100" : ""} rounded-lg`}
                      onPress={() =>
                        setWorkout((prev) => ({
                          ...prev,
                          difficulty: level.value,
                        }))
                      }
                    >
                      <Text
                        className={`text-center ${workout.difficulty === level.value ? "text-blue-700 font-semibold" : "text-gray-700"}`}
                      >
                        {level.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </View>

          {/* Category Selection */}
          <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
            <Text className="font-semibold text-gray-800 mb-3">Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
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
                    className={`${workout.category === category.value ? "text-white" : "text-gray-700"} font-medium`}
                  >
                    {category.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Muscle Groups */}
          <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
            <Text className="font-semibold text-gray-800 mb-3">
              Target Muscle Groups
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
          <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="font-semibold text-gray-800">Exercises</Text>
              <View className="flex-row">
                {isNew && (
                  <TouchableOpacity
                    className="bg-green-50 p-2 rounded-lg mr-2"
                    onPress={() => setShowTemplateModal(true)}
                  >
                    <Ionicons
                      name="library-outline"
                      size={20}
                      color="#10B981"
                    />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  className="bg-blue-50 p-2 rounded-lg"
                  onPress={addExercise}
                >
                  <Ionicons name="add" size={20} color="#3B82F6" />
                </TouchableOpacity>
              </View>
            </View>

            {workout.exercises?.map((exercise, index) => (
              <ExerciseForm
                key={exercise.id}
                exercise={exercise}
                onUpdate={(updatedExercise) =>
                  updateExercise(index, updatedExercise)
                }
                onDelete={() => deleteExercise(index)}
              />
            ))}

            {(!workout.exercises || workout.exercises.length === 0) && (
              <View className="py-8 items-center">
                <Ionicons name="barbell-outline" size={48} color="#9CA3AF" />
                <Text className="text-gray-500 mt-2">
                  No exercises added yet
                </Text>
                <Text className="text-gray-400 text-sm">
                  Tap + to add exercises
                </Text>
              </View>
            )}
          </View>

          <View className="pb-6">
            <TouchableOpacity
              className="bg-blue-600 py-4 rounded-xl shadow-lg"
              onPress={handleSubmit}
              activeOpacity={0.8}
            >
              <Text className="text-white text-lg font-semibold text-center">
                {isNew ? "Create Workout" : "Update Workout"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <TemplateModal
          visible={showTemplateModal}
          onClose={() => setShowTemplateModal(false)}
          onSelectTemplate={selectTemplate}
        />
      </KeyboardAvoidingView>
    </Animated.View>
  );
};

export default WorkoutFormScreen;
