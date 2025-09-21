import React, { useEffect, useRef } from "react";
import {
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useWorkout } from "@/context/WorkoutContext";
import { useAuth } from "@/context/AuthContext";
import { WORKOUT_CATEGORIES } from "@/types/workout";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");

const StatCard = ({
  title,
  value,
  icon,
  color,
  delay,
}: {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  delay: number;
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ scale: scaleAnim }],
      }}
      className="flex-1 mx-1"
    >
      <View className="bg-white rounded-2xl p-4 shadow-lg">
        <View className="flex-row items-center justify-between mb-2">
          <View
            style={{ backgroundColor: color + "20" }}
            className="p-2 rounded-full"
          >
            <Ionicons name={icon as any} size={20} color={color} />
          </View>
          <Text className="text-2xl font-bold text-gray-800">{value}</Text>
        </View>
        <Text className="text-sm text-gray-600 font-medium">{title}</Text>
      </View>
    </Animated.View>
  );
};

const QuickActionCard = ({
  title,
  subtitle,
  icon,
  color,
  onPress,
  delay,
}: {
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  onPress: () => void;
  delay: number;
}) => {
  const slideAnim = useRef(new Animated.Value(50)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 500,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={{
        opacity: opacityAnim,
        transform: [{ translateY: slideAnim }],
      }}
    >
      <TouchableOpacity
        className="bg-white rounded-2xl p-5 mb-4 shadow-lg"
        onPress={onPress}
        activeOpacity={0.8}
      >
        <View className="flex-row items-center">
          <LinearGradient
            colors={[color, color + "CC"]}
            className="p-3 rounded-xl mr-4"
          >
            <Ionicons name={icon as any} size={24} color="white" />
          </LinearGradient>
          <View className="flex-1">
            <Text className="text-lg font-semibold text-gray-800">{title}</Text>
            <Text className="text-sm text-gray-600 mt-1">{subtitle}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const Home = () => {
  const router = useRouter();
  const { stats, workouts } = useWorkout();
  const { user } = useAuth();
  const headerAnim = useRef(new Animated.Value(-50)).current;

  const recentWorkouts = workouts.slice(0, 3);
  const userName = user?.email?.split("@")[0] || "User";

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 0,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <View className="flex-1 bg-gray-50">
      <LinearGradient
        colors={["#3B82F6", "#1E40AF", "#1E3A8A"]}
        className="pt-12 pb-8 px-6"
      >
        <Animated.View style={{ transform: [{ translateY: headerAnim }] }}>
          <Text className="text-white text-lg font-medium">
            {getGreeting()}, {userName}! 👋
          </Text>
          <Text className="text-white text-2xl font-bold mt-1">
            Ready to crush your workout?
          </Text>
        </Animated.View>
      </LinearGradient>

      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Stats Cards */}
        <View className="flex-row mt-6 mb-6">
          <StatCard
            title="Total Workouts"
            value={stats.totalWorkouts}
            icon="barbell-outline"
            color="#3B82F6"
            delay={100}
          />
          <StatCard
            title="This Week"
            value={stats.thisWeekWorkouts}
            icon="calendar-outline"
            color="#10B981"
            delay={200}
          />
          <StatCard
            title="Current Streak"
            value={`${stats.streak} days`}
            icon="flame-outline"
            color="#F59E0B"
            delay={300}
          />
        </View>

        {/* Quick Actions */}
        <Text className="text-xl font-bold text-gray-800 mb-4">
          Quick Actions
        </Text>

        <QuickActionCard
          title="Start New Workout"
          subtitle="Create or choose from templates"
          icon="add-circle-outline"
          color="#3B82F6"
          onPress={() => router.push("/(dashboard)/workouts/new")}
          delay={400}
        />

        <QuickActionCard
          title="View All Workouts"
          subtitle="See your workout history"
          icon="list-outline"
          color="#10B981"
          onPress={() => router.push("/(dashboard)/workouts")}
          delay={500}
        />

        <QuickActionCard
          title="Progress Tracker"
          subtitle="Track your fitness journey"
          icon="trending-up-outline"
          color="#8B5CF6"
          onPress={() => router.push("/(dashboard)/progress")}
          delay={600}
        />

        {/* Recent Workouts */}
        {recentWorkouts.length > 0 && (
          <>
            <Text className="text-xl font-bold text-gray-800 mb-4 mt-6">
              Recent Workouts
            </Text>
            {recentWorkouts.map((workout, index) => {
              const category = WORKOUT_CATEGORIES.find(
                (cat) => cat.value === workout.category
              );
              return (
                <Animated.View
                  key={workout.id}
                  style={{
                    opacity: new Animated.Value(0),
                    transform: [{ translateY: new Animated.Value(30) }],
                  }}
                  onLayout={() => {
                    Animated.timing(new Animated.Value(0), {
                      toValue: 1,
                      duration: 500,
                      delay: 700 + index * 100,
                      useNativeDriver: true,
                    }).start();
                  }}
                >
                  <TouchableOpacity
                    className="bg-white rounded-xl p-4 mb-3 shadow-md"
                    onPress={() =>
                      router.push(`/(dashboard)/workouts/${workout.id}`)
                    }
                    activeOpacity={0.7}
                  >
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <View className="flex-row items-center mb-2">
                          <View
                            style={{ backgroundColor: category?.color + "20" }}
                            className="p-2 rounded-lg mr-3"
                          >
                            <Ionicons
                              name={category?.icon as any}
                              size={16}
                              color={category?.color}
                            />
                          </View>
                          <Text className="font-semibold text-gray-800 flex-1">
                            {workout.title}
                          </Text>
                          {workout.completed && (
                            <View className="bg-green-100 px-2 py-1 rounded-full">
                              <Text className="text-green-700 text-xs font-medium">
                                Completed
                              </Text>
                            </View>
                          )}
                        </View>
                        <Text className="text-sm text-gray-600">
                          {workout.exercises.length} exercises •{" "}
                          {workout.estimatedDuration} min
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </>
        )}

        {/* Motivation Section */}
        <LinearGradient
          colors={["#6366F1", "#8B5CF6", "#A855F7"]}
          className="rounded-2xl p-6 mt-6"
        >
          <View className="flex-row items-center">
            <View className="flex-1">
              <Text className="text-white text-lg font-bold mb-2">
                Stay Consistent! 💪
              </Text>
              <Text className="text-white/90 text-sm leading-5">
                {stats.streak > 0
                  ? `Amazing! You're on a ${stats.streak}-day streak. Keep it going!`
                  : "Every workout is a step closer to your goals. Start today!"}
              </Text>
            </View>
            <View className="bg-white/20 p-3 rounded-full ml-4">
              <Ionicons name="trophy-outline" size={24} color="white" />
            </View>
          </View>
        </LinearGradient>
      </ScrollView>
    </View>
  );
};

export default Home;
