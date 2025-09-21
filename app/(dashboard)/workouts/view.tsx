import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Animated,
  Modal,
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useLoader } from '@/context/LoaderContext';
import { getWorkout, updateWorkout, updateExerciseProgress } from '@/services/workoutService';
import { Workout, Exercise, WORKOUT_CATEGORIES, DIFFICULTY_LEVELS } from '@/types/workout';

const ExerciseCard = ({
  exercise,
  onToggleComplete,
  onUpdateProgress,
  workoutCompleted
}: {
  exercise: Exercise;
  onToggleComplete: () => void;
  onUpdateProgress: (updates: Partial<Exercise>) => void;
  workoutCompleted: boolean;
}) => {
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [tempProgress, setTempProgress] = useState(exercise);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleToggle = () => {
    if (workoutCompleted) return;

    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      })
    ]).start();

    onToggleComplete();
  };

  const saveProgress = () => {
    onUpdateProgress(tempProgress);
    setShowProgressModal(false);
  };

  return (
    <>
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          className={`bg-white rounded-xl p-4 mb-3 shadow-sm border-l-4 ${
            exercise.completed ? 'border-green-500 bg-green-50' : 'border-gray-300'
          }`}
          onPress={handleToggle}
          activeOpacity={workoutCompleted ? 1 : 0.7}
          disabled={workoutCompleted}
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <View className="flex-row items-center mb-2">
                <View className={`w-6 h-6 rounded-full border-2 mr-3 items-center justify-center ${
                  exercise.completed
                    ? 'bg-green-500 border-green-500'
                    : 'border-gray-300'
                }`}>
                  {exercise.completed && (
                    <Ionicons name="checkmark" size={16} color="white" />
                  )}
                </View>
                <Text className={`text-lg font-semibold ${
                  exercise.completed ? 'text-green-700 line-through' : 'text-gray-800'
                }`}>
                  {exercise.name}
                </Text>
              </View>

              <View className="ml-9">
                <View className="flex-row flex-wrap">
                  {exercise.sets && exercise.reps && (
                    <View className="bg-blue-100 px-2 py-1 rounded mr-2 mb-1">
                      <Text className="text-blue-700 text-xs font-medium">
                        {exercise.sets} × {exercise.reps}
                      </Text>
                    </View>
                  )}
                  {exercise.weight && (
                    <View className="bg-red-100 px-2 py-1 rounded mr-2 mb-1">
                      <Text className="text-red-700 text-xs font-medium">
                        {exercise.weight}kg
                      </Text>
                    </View>
                  )}
                  {exercise.duration && (
                    <View className="bg-yellow-100 px-2 py-1 rounded mr-2 mb-1">
                      <Text className="text-yellow-700 text-xs font-medium">
                        {Math.floor(exercise.duration / 60)}:{(exercise.duration % 60).toString().padStart(2, '0')}
                      </Text>
                    </View>
                  )}
                  {exercise.distance && (
                    <View className="bg-purple-100 px-2 py-1 rounded mr-2 mb-1">
                      <Text className="text-purple-700 text-xs font-medium">
                        {exercise.distance}km
                      </Text>
                    </View>
                  )}
                </View>

                {exercise.notes && (
                  <Text className="text-gray-600 text-sm mt-2 italic">
                    {exercise.notes}
                  </Text>
                )}
              </div>
            </View>

            {!workoutCompleted && (
              <TouchableOpacity
                className="p-2 bg-gray-100 rounded-lg"
                onPress={() => {
                  setTempProgress(exercise);
                  setShowProgressModal(true);
                }}
              >
                <MaterialIcons name="edit" size={16} color="#6B7280" />
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>

      {/* Progress Modal */}
      <Modal
        visible={showProgressModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View className="flex-1 bg-gray-50">
          <View className="bg-white px-6 pt-12 pb-6 shadow-sm">
            <View className="flex-row items-center justify-between">
              <Text className="text-xl font-bold text-gray-800">Update Progress</Text>
              <TouchableOpacity onPress={() => setShowProgressModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView className="flex-1 px-6">
            <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
              <Text className="font-semibold text-gray-800 mb-4">{exercise.name}</Text>

              {/* Sets and Reps */}
              <View className="flex-row mb-4">
                <View className="flex-1 mr-2">
                  <Text className="text-sm text-gray-600 mb-2">Sets</Text>
                  <View className="bg-gray-50 rounded-lg p-3">
                    <Text className="text-center text-lg font-semibold">
                      {tempProgress.sets || 0}
                    </Text>
                  </View>
                  <View className="flex-row mt-2">
                    <TouchableOpacity
                      className="flex-1 bg-gray-200 py-2 rounded-l-lg"
                      onPress={() => setTempProgress(prev => ({
                        ...prev,
                        sets: Math.max((prev.sets || 0) - 1, 0)
                      }))}
                    >
                      <Text className="text-center font-bold">-</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      className="flex-1 bg-gray-200 py-2 rounded-r-lg"
                      onPress={() => setTempProgress(prev => ({
                        ...prev,
                        sets: (prev.sets || 0) + 1
                      }))}
                    >
                      <Text className="text-center font-bold">+</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View className="flex-1 ml-2">
                  <Text className="text-sm text-gray-600 mb-2">Reps</Text>
                  <View className="bg-gray-50 rounded-lg p-3">
                    <Text className="text-center text-lg font-semibold">
                      {tempProgress.reps || 0}
                    </Text>
                  </View>
                  <View className="flex-row mt-2">
                    <TouchableOpacity
                      className="flex-1 bg-gray-200 py-2 rounded-l-lg"
                      onPress={() => setTempProgress(prev => ({
                        ...prev,
                        reps: Math.max((prev.reps || 0) - 1, 0)
                      }))}
                    >
                      <Text className="text-center font-bold">-</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      className="flex-1 bg-gray-200 py-2 rounded-r-lg"
                      onPress={() => setTempProgress(prev => ({
                        ...prev,
                        reps: (prev.reps || 0) + 1
                      }))}
                    >
                      <Text className="text-center font-bold">+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Weight */}
              <View className="mb-4">
                <Text className="text-sm text-gray-600 mb-2">Weight (kg)</Text>
                <View className="bg-gray-50 rounded-lg p-3 mb-2">
                  <Text className="text-center text-lg font-semibold">
                    {tempProgress.weight || 0}
                  </Text>
                </View>
                <View className="flex-row">
                  <TouchableOpacity
                    className="flex-1 bg-gray-200 py-2 rounded-l-lg mr-1"
                    onPress={() => setTempProgress(prev => ({
                      ...prev,
                      weight: Math.max((prev.weight || 0) - 2.5, 0)
                    }))}
                  >
                    <Text className="text-center font-bold">-2.5</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="flex-1 bg-gray-200 py-2 mx-1"
                    onPress={() => setTempProgress(prev => ({
                      ...prev,
                      weight: Math.max((prev.weight || 0) - 1, 0)
                    }))}
                  >
                    <Text className="text-center font-bold">-1</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="flex-1 bg-gray-200 py-2 mx-1"
                    onPress={() => setTempProgress(prev => ({
                      ...prev,
                      weight: (prev.weight || 0) + 1
                    }))}
                  >
                    <Text className="text-center font-bold">+1</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="flex-1 bg-gray-200 py-2 rounded-r-lg ml-1"
                    onPress={() => setTempProgress(prev => ({
                      ...prev,
                      weight: (prev.weight || 0) + 2.5
                    }))}
                  >
                    <Text className="text-center font-bold">+2.5</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                className="bg-blue-600 py-3 rounded-xl"
                onPress={saveProgress}
              >
                <Text className="text-white text-center font-semibold">Save Progress</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </>
  );
};

const WorkoutDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { showLoader, hideLoader } = useLoader();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (id) {
      loadWorkout();
    }
  }, [id]);

  useEffect(() => {
    if (workout) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }
  }, [workout]);

  const loadWorkout = async () => {
    try {
      showLoader();
      const workoutData = await getWorkout(id);
      setWorkout(workoutData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load workout');
      router.back();
    } finally {
      hideLoader();
    }
  };

  const toggleExerciseComplete = async (exerciseIndex: number) => {
    if (!workout) return;

    const updatedExercises = workout.exercises.map((exercise, index) =>
      index === exerciseIndex
        ? { ...exercise, completed: !exercise.completed }
        : exercise
    );

    try {
      await updateWorkout(workout.id!, { exercises: updatedExercises });
      setWorkout(prev => prev ? { ...prev, exercises: updatedExercises } : null);
    } catch (error) {
      Alert.alert('Error', 'Failed to update exercise');
    }
  };

  const updateExerciseProgressHandler = async (exerciseIndex: number, updates: Partial<Exercise>) => {
    if (!workout) return;

    const updatedExercises = workout.exercises.map((exercise, index) =>
      index === exerciseIndex ? { ...exercise, ...updates } : exercise
    );

    try {
      await updateWorkout(workout.id!, { exercises: updatedExercises });
      setWorkout(prev => prev ? { ...prev, exercises: updatedExercises } : null);
    } catch (error) {
      Alert.alert('Error', 'Failed to update exercise progress');
    }
  };

  const completeWorkout = async () => {
    if (!workout) return;

    Alert.alert(
      'Complete Workout',
      'Mark this workout as completed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            try {
              showLoader();
              await updateWorkout(workout.id!, {
                completed: true,
                completedAt: new Date()
              });
              setWorkout(prev => prev ? {
                ...prev,
                completed: true,
                completedAt: new Date()
              } : null);
              Alert.alert('Success', 'Workout completed! Great job!');
            } catch (error) {
              Alert.alert('Error', 'Failed to complete workout');
            } finally {
              hideLoader();
            }
          }
        }
      ]
    );
  };

  if (!workout) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <Text className="text-gray-500">Loading workout...</Text>
      </View>
    );
  }

  const category = WORKOUT_CATEGORIES.find(cat => cat.value === workout.category);
  const difficulty = DIFFICULTY_LEVELS.find(diff => diff.value === workout.difficulty);
  const completedExercises = workout.exercises.filter(ex => ex.completed).length;
  const progressPercentage = workout.exercises.length > 0
    ? (completedExercises / workout.exercises.length) * 100
    : 0;

  return (
    <Animated.View style={{ flex: 1, opacity: fadeAnim }} className="bg-gray-50">
      {/* Header */}
      <LinearGradient
        colors={[category?.color || '#3B82F6', (category?.color || '#3B82F6') + 'CC']}
        className="pt-12 pb-6"
      >
        <View className="px-6">
          <View className="flex-row items-center justify-between mb-4">
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push(`/(dashboard)/workouts/${workout.id}`)}
            >
              <MaterialIcons name="edit" size={24} color="white" />
            </TouchableOpacity>
          </View>

          <View className="flex-row items-center mb-4">
            <View className="bg-white/20 p-3 rounded-xl mr-4">
              <Ionicons name={category?.icon as any} size={24} color="white" />
            </View>
            <View className="flex-1">
              <Text className="text-white text-2xl font-bold">{workout.title}</Text>
              <Text className="text-white/90 text-sm">
                {category?.label} • {difficulty?.label} • {workout.estimatedDuration} min
              </Text>
            </View>
          </View>

          {workout.description && (
            <Text className="text-white/90 mb-4">{workout.description}</Text>
          )}

          {/* Progress Bar */}
          <View className="bg-white/20 rounded-xl p-4">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-white font-semibold">Progress</Text>
              <Text className="text-white">
                {completedExercises}/{workout.exercises.length} exercises
              </Text>
            </View>
            <View className="h-3 bg-white/30 rounded-full">
              <View
                className="h-3 bg-white rounded-full"
                style={{ width: `${progressPercentage}%` }}
              />
            </View>
            <Text className="text-white/80 text-sm text-center mt-2">
              {Math.round(progressPercentage)}% Complete
            </Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        className="flex-1 px-6 -mt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Muscle Groups */}
        <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
          <Text className="font-semibold text-gray-800 mb-3">Target Muscles</Text>
          <View className="flex-row flex-wrap">
            {workout.targetMuscleGroups.map((muscle, index) => (
              <View key={index} className="bg-blue-100 px-3 py-1 rounded-full mr-2 mb-2">
                <Text className="text-blue-700 text-sm font-medium">{muscle}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Exercises */}
        <View className="mb-6">
          <Text className="text-xl font-bold text-gray-800 mb-4">Exercises</Text>
          {workout.exercises.map((exercise, index) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              onToggleComplete={() => toggleExerciseComplete(index)}
              onUpdateProgress={(updates) => updateExerciseProgressHandler(index, updates)}
              workoutCompleted={workout.completed}
            />
          ))}
        </View>
      </ScrollView>

      {/* Complete Workout Button */}
      {!workout.completed && (
        <View className="absolute bottom-6 left-6 right-6">
          <TouchableOpacity
            className={`py-4 rounded-xl shadow-lg ${
              progressPercentage === 100 ? 'bg-green-600' : 'bg-blue-600'
            }`}
            onPress={completeWorkout}
            activeOpacity={0.8}
          >
            <Text className="text-white text-lg font-semibold text-center">
              {progressPercentage === 100 ? '🎉 Complete Workout' : 'Mark as Complete'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Completion Badge */}
      {workout.completed && (
        <View className="absolute bottom-6 left-6 right-6">
          <View className="bg-green-100 border border-green-300 rounded-xl p-4 flex-row items-center justify-center">
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <Text className="text-green-700 font-semibold ml-2">
              Workout Completed! 🎉
            </Text>
          </View>
        </View>
      )}
    </Animated.View>
  );
};

export default WorkoutDetailScreen;
