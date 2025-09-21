import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useWorkout } from "@/context/WorkoutContext";
import { WORKOUT_CATEGORIES } from "@/types/workout";

const { width } = Dimensions.get("window");

const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  color,
  delay,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: string;
  color: string;
  delay: number;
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
  }, []);

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
      className="bg-white rounded-2xl p-5 shadow-lg mb-4"
    >
      <View className="flex-row items-center justify-between mb-3">
        <LinearGradient
          colors={[color, color + "CC"]}
          className="p-3 rounded-xl"
        >
          <Ionicons name={icon as any} size={24} color="white" />
        </LinearGradient>
        <Text className="text-3xl font-bold text-gray-800">{value}</Text>
      </View>
      <Text className="text-lg font-semibold text-gray-800 mb-1">{title}</Text>
      {subtitle && <Text className="text-sm text-gray-500">{subtitle}</Text>}
    </Animated.View>
  );
};

const CategoryChart = ({ stats }: { stats: any }) => {
  const categories = Object.entries(stats.categoryBreakdown || {});
  const total = categories.reduce(
    (sum, [_, count]) => sum + (count as number),
    0
  );

  if (total === 0) return null;

  return (
    <View className="bg-white rounded-2xl p-5 shadow-lg mb-6">
      <Text className="text-lg font-bold text-gray-800 mb-4">
        Workout Categories
      </Text>

      {categories.map(([category, count], index) => {
        const categoryData = WORKOUT_CATEGORIES.find(
          (cat) => cat.value === category
        );
        const percentage = ((count as number) / total) * 100;

        return (
          <View key={category} className="mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <View className="flex-row items-center">
                <View
                  style={{ backgroundColor: categoryData?.color + "20" }}
                  className="p-2 rounded-lg mr-3"
                >
                  <Ionicons
                    name={categoryData?.icon as any}
                    size={16}
                    color={categoryData?.color}
                  />
                </View>
                <Text className="font-medium text-gray-700">
                  {categoryData?.label || category}
                </Text>
              </View>
              <View className="flex-row items-center">
                <Text className="font-semibold text-gray-800 mr-2">
                  {count}
                </Text>
                <Text className="text-sm text-gray-500">
                  ({percentage.toFixed(0)}%)
                </Text>
              </View>
            </View>
            <View className="h-2 bg-gray-200 rounded-full">
              <Animated.View
                className="h-2 rounded-full"
                style={{
                  backgroundColor: categoryData?.color || "#3B82F6",
                  width: `${percentage}%`,
                }}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
};

const WeeklyProgress = ({ workouts }: { workouts: any[] }) => {
  const getWeeklyData = () => {
    const today = new Date();
    const weekData = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      const dayWorkouts = workouts.filter((workout) => {
        const workoutDate = new Date(workout.createdAt);
        return (
          workoutDate.toDateString() === date.toDateString() &&
          workout.completed
        );
      });

      weekData.push({
        day: date.toLocaleDateString("en", { weekday: "short" }),
        count: dayWorkouts.length,
        date: date.getDate(),
      });
    }

    return weekData;
  };

  const weeklyData = getWeeklyData();
  const maxCount = Math.max(...weeklyData.map((d) => d.count), 1);

  return (
    <View className="bg-white rounded-2xl p-5 shadow-lg mb-6">
      <Text className="text-lg font-bold text-gray-800 mb-4">
        This Week's Activity
      </Text>

      <View
        className="flex-row justify-between items-end"
        style={{ height: 120 }}
      >
        {weeklyData.map((day, index) => {
          const barHeight = (day.count / maxCount) * 80;
          const isToday = day.date === new Date().getDate();

          return (
            <View key={index} className="items-center flex-1">
              <View
                className="w-8 bg-blue-600 rounded-t-md mb-2"
                style={{
                  height: Math.max(barHeight, 4),
                  backgroundColor: isToday ? "#3B82F6" : "#93C5FD",
                }}
              />
              <Text className="text-xs text-gray-600 mb-1">{day.count}</Text>
              <Text
                className={`text-xs ${isToday ? "font-bold text-blue-600" : "text-gray-500"}`}
              >
                {day.day}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const RecentAchievements = ({ stats }: { stats: any }) => {
  const achievements = [];

  if (stats.streak >= 7) {
    achievements.push({
      title: "Week Warrior",
      description: `${stats.streak} day streak!`,
      icon: "flame",
      color: "#F59E0B",
    });
  }

  if (stats.totalWorkouts >= 10) {
    achievements.push({
      title: "Dedicated Athlete",
      description: `${stats.totalWorkouts} workouts completed`,
      icon: "trophy",
      color: "#EF4444",
    });
  }

  if (stats.thisWeekWorkouts >= 5) {
    achievements.push({
      title: "Weekly Champion",
      description: `${stats.thisWeekWorkouts} workouts this week`,
      icon: "star",
      color: "#10B981",
    });
  }

  if (achievements.length === 0) {
    achievements.push({
      title: "Getting Started",
      description: "Complete your first workout!",
      icon: "flag",
      color: "#6366F1",
    });
  }

  return (
    <View className="bg-white rounded-2xl p-5 shadow-lg mb-6">
      <Text className="text-lg font-bold text-gray-800 mb-4">Achievements</Text>

      {achievements.map((achievement, index) => (
        <View
          key={index}
          className="flex-row items-center p-3 bg-gray-50 rounded-xl mb-3"
        >
          <LinearGradient
            colors={[achievement.color, achievement.color + "CC"]}
            className="p-3 rounded-xl mr-4"
          >
            <Ionicons name={achievement.icon as any} size={20} color="white" />
          </LinearGradient>
          <View className="flex-1">
            <Text className="font-semibold text-gray-800">
              {achievement.title}
            </Text>
            <Text className="text-sm text-gray-600">
              {achievement.description}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const ProgressScreen = () => {
  const { stats, workouts } = useWorkout();
  const [selectedPeriod, setSelectedPeriod] = useState<
    "week" | "month" | "all"
  >("week");
  const headerAnim = useRef(new Animated.Value(-50)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const getFilteredWorkouts = () => {
    const now = new Date();
    switch (selectedPeriod) {
      case "week":
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return workouts.filter((w) => new Date(w.createdAt) >= weekAgo);
      case "month":
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return workouts.filter((w) => new Date(w.createdAt) >= monthAgo);
      default:
        return workouts;
    }
  };

  const filteredWorkouts = getFilteredWorkouts();
  const completionRate =
    filteredWorkouts.length > 0
      ? (filteredWorkouts.filter((w) => w.completed).length /
          filteredWorkouts.length) *
        100
      : 0;

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <LinearGradient colors={["#6366F1", "#8B5CF6"]} className="pt-12 pb-6">
        <Animated.View
          style={{ transform: [{ translateY: headerAnim }] }}
          className="px-6"
        >
          <Text className="text-white text-2xl font-bold mb-4">
            Progress Tracker
          </Text>

          {/* Period Selector */}
          <View className="flex-row bg-white/20 rounded-xl p-1">
            {(["week", "month", "all"] as const).map((period) => (
              <TouchableOpacity
                key={period}
                className={`flex-1 py-2 rounded-lg ${
                  selectedPeriod === period ? "bg-white/30" : ""
                }`}
                onPress={() => setSelectedPeriod(period)}
              >
                <Text
                  className={`text-center font-medium ${
                    selectedPeriod === period ? "text-white" : "text-white/70"
                  }`}
                >
                  {period === "all"
                    ? "All Time"
                    : period.charAt(0).toUpperCase() + period.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      </LinearGradient>

      <ScrollView
        className="flex-1 px-6 -mt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Main Stats */}
        <View className="flex-row mb-4">
          <View className="flex-1 mr-2">
            <StatCard
              title="Total Workouts"
              value={filteredWorkouts.length}
              subtitle={`${selectedPeriod === "all" ? "All time" : `This ${selectedPeriod}`}`}
              icon="barbell-outline"
              color="#3B82F6"
              delay={100}
            />
          </View>
          <View className="flex-1 ml-2">
            <StatCard
              title="Completion Rate"
              value={`${completionRate.toFixed(0)}%`}
              subtitle={`${filteredWorkouts.filter((w) => w.completed).length} completed`}
              icon="checkmark-circle-outline"
              color="#10B981"
              delay={200}
            />
          </View>
        </View>

        <View className="flex-row mb-6">
          <View className="flex-1 mr-2">
            <StatCard
              title="Current Streak"
              value={`${stats.streak} days`}
              subtitle={stats.streak > 0 ? "Keep it up!" : "Start today!"}
              icon="flame-outline"
              color="#F59E0B"
              delay={300}
            />
          </View>
          <View className="flex-1 ml-2">
            <StatCard
              title="This Week"
              value={stats.thisWeekWorkouts}
              subtitle="Workouts completed"
              icon="calendar-outline"
              color="#8B5CF6"
              delay={400}
            />
          </View>
        </View>

        {/* Weekly Progress Chart */}
        <WeeklyProgress workouts={workouts} />

        {/* Category Breakdown */}
        <CategoryChart stats={stats} />

        {/* Achievements */}
        <RecentAchievements stats={stats} />

        {/* Motivational Message */}
        <LinearGradient
          colors={["#EC4899", "#BE185D"]}
          className="rounded-2xl p-6"
        >
          <View className="flex-row items-center">
            <View className="flex-1">
              <Text className="text-white text-lg font-bold mb-2">
                {stats.streak > 0
                  ? `🔥 ${stats.streak} Day Streak!`
                  : "🚀 Start Your Journey"}
              </Text>
              <Text className="text-white/90 text-sm leading-5">
                {stats.streak > 0
                  ? "You're on fire! Consistency is the key to success."
                  : "Every expert was once a beginner. Your first workout awaits!"}
              </Text>
            </View>
            <View className="bg-white/20 p-4 rounded-full ml-4">
              <Ionicons
                name={stats.streak > 0 ? "trending-up-outline" : "play-outline"}
                size={28}
                color="white"
              />
            </View>
          </View>
        </LinearGradient>
      </ScrollView>
    </View>
  );
};

export default ProgressScreen;
