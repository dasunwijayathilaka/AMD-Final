import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useRef, useEffect, useState } from "react";
import {
  Image,
  Text,
  TouchableOpacity,
  View,
  Animated,
  Dimensions,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useAuth } from "@/context/AuthContext";

const { width, height } = Dimensions.get("window");

const FeatureCard = ({
  icon,
  title,
  description,
  delay,
}: {
  icon: string;
  title: string;
  description: string;
  delay: number;
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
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
      className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 mb-4"
    >
      <LinearGradient
        colors={["#3B82F6", "#1E40AF"]}
        className="w-16 h-16 rounded-2xl items-center justify-center mb-4"
      >
        <Ionicons name={icon as any} size={28} color="white" />
      </LinearGradient>
      <Text className="text-white text-xl font-bold mb-2">{title}</Text>
      <Text className="text-white/80 leading-6">{description}</Text>
    </Animated.View>
  );
};

const FloatingElement = ({
  children,
  duration = 3000,
  delay = 0,
}: {
  children: React.ReactNode;
  duration?: number;
  delay?: number;
}) => {
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animate = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(translateY, {
            toValue: -10,
            duration: duration / 2,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: 0,
            duration: duration / 2,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    const timer = setTimeout(animate, delay);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View style={{ transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
};

const Index = () => {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [currentFeature, setCurrentFeature] = useState(0);

  // Animation refs
  const logoAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;
  const subtitleAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  const features = [
    {
      icon: "barbell-outline",
      title: "Track Workouts",
      description:
        "Create, customize, and track your workout routines with detailed exercise logs.",
    },
    {
      icon: "trending-up-outline",
      title: "Monitor Progress",
      description:
        "Visualize your fitness journey with comprehensive progress tracking and analytics.",
    },
    {
      icon: "trophy-outline",
      title: "Achieve Goals",
      description:
        "Set fitness goals, build streaks, and celebrate your achievements along the way.",
    },
  ];

  useEffect(() => {
    // If user is already logged in, redirect to dashboard
    if (!loading && user) {
      router.replace("/(dashboard)/home");
      return;
    }

    // Start animation sequence
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(logoAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(titleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(subtitleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(buttonAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto-cycle through features
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [loading, user]);

  const handleStart = () => {
    router.replace("/(auth)/login");
  };

  if (loading) {
    return (
      <View className="flex-1 bg-blue-600 items-center justify-center">
        <Ionicons name="barbell" size={64} color="white" />
        <Text className="text-white text-lg font-semibold mt-4">
          Loading...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      <StatusBar style="light" />
      <LinearGradient
        colors={["#0f172a", "#1e293b", "#334155"]}
        className="flex-1"
      >
        {/* Background Elements */}
        <View className="absolute inset-0">
          <FloatingElement duration={4000}>
            <View
              className="absolute bg-blue-500/10 rounded-full"
              style={{
                width: 200,
                height: 200,
                top: height * 0.1,
                right: -50,
              }}
            />
          </FloatingElement>
          <FloatingElement duration={5000} delay={1000}>
            <View
              className="absolute bg-purple-500/10 rounded-full"
              style={{
                width: 150,
                height: 150,
                bottom: height * 0.2,
                left: -30,
              }}
            />
          </FloatingElement>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 60 }}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={{
              flex: 1,
              transform: [{ scale: scaleAnim }],
            }}
          >
            {/* Hero Section */}
            <View className="items-center mb-12">
              {/* Logo Animation */}
              <Animated.View
                style={{
                  opacity: logoAnim,
                  transform: [
                    {
                      translateY: logoAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-50, 0],
                      }),
                    },
                  ],
                }}
                className="mb-8"
              >
                <FloatingElement>
                  <LinearGradient
                    colors={["#3B82F6", "#8B5CF6", "#EC4899"]}
                    className="w-24 h-24 rounded-3xl items-center justify-center shadow-2xl"
                  >
                    <Ionicons name="barbell" size={48} color="white" />
                  </LinearGradient>
                </FloatingElement>
              </Animated.View>

              {/* Title */}
              <Animated.View
                style={{
                  opacity: titleAnim,
                  transform: [
                    {
                      translateY: titleAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [30, 0],
                      }),
                    },
                  ],
                }}
                className="mb-6"
              >
                <Text className="text-5xl font-extrabold text-center text-white mb-4">
                  Fit
                  <LinearGradient
                    colors={["#3B82F6", "#8B5CF6"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Text className="text-5xl font-extrabold">Track</Text>
                  </LinearGradient>
                </Text>
                <View className="h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full w-32 mx-auto" />
              </Animated.View>

              {/* Subtitle */}
              <Animated.View
                style={{
                  opacity: subtitleAnim,
                  transform: [
                    {
                      translateY: subtitleAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [30, 0],
                      }),
                    },
                  ],
                }}
              >
                <Text className="text-xl text-gray-300 text-center leading-7 mb-8">
                  Your ultimate fitness companion.{"\n"}
                  <Text className="text-blue-400 font-semibold">
                    Track workouts
                  </Text>
                  ,
                  <Text className="text-purple-400 font-semibold">
                    {" "}
                    monitor progress
                  </Text>
                  , and{"\n"}
                  <Text className="text-pink-400 font-semibold">
                    achieve your goals
                  </Text>
                  .
                </Text>
              </Animated.View>
            </View>

            {/* Features Section */}
            <View className="mb-12">
              <Text className="text-2xl font-bold text-white text-center mb-8">
                Everything you need to succeed
              </Text>

              {features.map((feature, index) => (
                <FeatureCard
                  key={index}
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                  delay={600 + index * 200}
                />
              ))}
            </View>

            {/* CTA Section */}
            <Animated.View
              style={{
                opacity: buttonAnim,
                transform: [
                  {
                    translateY: buttonAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [50, 0],
                    }),
                  },
                ],
              }}
              className="mb-8"
            >
              {/* Main CTA Button */}
              <TouchableOpacity
                onPress={handleStart}
                activeOpacity={0.8}
                className="mb-6"
              >
                <LinearGradient
                  colors={["#3B82F6", "#1E40AF", "#1E3A8A"]}
                  className="rounded-2xl py-5 items-center shadow-2xl"
                >
                  <View className="flex-row items-center">
                    <Text className="text-white text-xl font-bold mr-2">
                      Start Your Journey
                    </Text>
                    <Ionicons name="arrow-forward" size={24} color="white" />
                  </View>
                </LinearGradient>
              </TouchableOpacity>

              {/* Secondary Info */}
              <View className="flex-row items-center justify-center mb-4">
                <View className="flex-row items-center mr-6">
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                  <Text className="text-gray-300 ml-2">Free to use</Text>
                </View>
                <View className="flex-row items-center">
                  <Ionicons name="shield-checkmark" size={20} color="#10B981" />
                  <Text className="text-gray-300 ml-2">Secure data</Text>
                </View>
              </View>

              <Text className="text-center text-gray-400 text-sm">
                Join thousands of fitness enthusiasts already using FitTrack
              </Text>
            </Animated.View>
          </Animated.View>
        </ScrollView>

        {/* Bottom Wave Decoration */}
        <View className="absolute bottom-0 left-0 right-0">
          <LinearGradient
            colors={["transparent", "rgba(59, 130, 246, 0.1)"]}
            className="h-32"
          />
        </View>
      </LinearGradient>
    </View>
  );
};

export default Index;
