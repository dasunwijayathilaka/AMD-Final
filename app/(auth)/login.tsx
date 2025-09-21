import { login } from "@/services/authService";
import { useRouter } from "expo-router";
import React, { useState, useRef, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";

const { height } = Dimensions.get("window");

const AnimatedTextInput = ({
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  delay,
}: {
  icon: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: any;
  delay: number;
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const [isFocused, setIsFocused] = useState(false);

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
      className="mb-4"
    >
      <View
        className={`bg-white/90 backdrop-blur-sm rounded-2xl p-4 flex-row items-center shadow-lg ${
          isFocused ? "border-2 border-blue-400" : "border border-white/20"
        }`}
      >
        <Ionicons
          name={icon as any}
          size={20}
          color={isFocused ? "#3B82F6" : "#9CA3AF"}
        />
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          className="flex-1 ml-3 text-gray-800 text-base"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoCapitalize="none"
        />
      </View>
    </Animated.View>
  );
};

const Login = () => {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Animation refs
  const logoAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    // Start animations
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
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(titleAnim, {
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
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Validation Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
      // Success feedback
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();

      router.replace("/(dashboard)/home");
    } catch (error: any) {
      console.log(error);
      Alert.alert(
        "Login Failed",
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
    >
      <StatusBar style="light" />
      <LinearGradient
        colors={["#667eea", "#764ba2", "#f093fb"]}
        className="flex-1"
      >
        <Animated.View
          style={{
            flex: 1,
            transform: [{ scale: scaleAnim }],
          }}
          className="px-8 justify-center"
        >
          {/* Back Button */}
          <Animated.View
            style={{ opacity: logoAnim }}
            className="absolute top-12 left-6 z-10"
          >
            <TouchableOpacity
              onPress={() => router.replace("/")}
              className="bg-white/20 backdrop-blur-sm p-3 rounded-full"
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-back" size={20} color="white" />
            </TouchableOpacity>
          </Animated.View>

          {/* Logo & Branding */}
          <Animated.View
            style={{
              opacity: logoAnim,
              transform: [
                {
                  translateY: logoAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-30, 0],
                  }),
                },
              ],
            }}
            className="items-center mb-12"
          >
            <View className="bg-white/20 backdrop-blur-sm p-6 rounded-3xl mb-6">
              <Ionicons name="barbell" size={48} color="white" />
            </View>
            <Text className="text-white text-3xl font-bold mb-2">
              Welcome Back
            </Text>
            <Text className="text-white/80 text-base text-center">
              Sign in to continue your fitness journey
            </Text>
          </Animated.View>

          {/* Form */}
          <Animated.View style={{ opacity: titleAnim }}>
            <AnimatedTextInput
              icon="mail-outline"
              placeholder="Email address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              delay={200}
            />

            <View className="relative">
              <AnimatedTextInput
                icon="lock-closed-outline"
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                delay={300}
              />
              <TouchableOpacity
                className="absolute right-4 top-4"
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#9CA3AF"
                />
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <Animated.View
              style={{
                opacity: buttonAnim,
                transform: [
                  {
                    translateY: buttonAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
              }}
            >
              <TouchableOpacity
                className="bg-white rounded-2xl py-4 shadow-xl mb-6"
                onPress={handleLogin}
                disabled={isLoading}
                activeOpacity={0.9}
              >
                {isLoading ? (
                  <View className="flex-row items-center justify-center">
                    <ActivityIndicator color="#3B82F6" size="small" />
                    <Text className="text-blue-600 text-lg font-semibold ml-2">
                      Signing In...
                    </Text>
                  </View>
                ) : (
                  <Text className="text-blue-600 text-lg font-semibold text-center">
                    Sign In
                  </Text>
                )}
              </TouchableOpacity>

              {/* Register Link */}
              <View className="flex-row justify-center items-center">
                <Text className="text-white/80 text-base">
                  Don't have an account?
                </Text>
                <Pressable
                  onPress={() => router.push("/register")}
                  className="ml-1"
                >
                  <Text className="text-white text-base font-semibold underline">
                    Sign Up
                  </Text>
                </Pressable>
              </View>
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
};

export default Login;
