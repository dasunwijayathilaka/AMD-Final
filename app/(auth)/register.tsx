import { register } from "@/services/authService";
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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";

const AnimatedTextInput = ({
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  delay,
  error,
}: {
  icon: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: any;
  delay: number;
  error?: string;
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
          error
            ? "border-2 border-red-400"
            : isFocused
              ? "border-2 border-blue-400"
              : "border border-white/20"
        }`}
      >
        <Ionicons
          name={icon as any}
          size={20}
          color={error ? "#EF4444" : isFocused ? "#3B82F6" : "#9CA3AF"}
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
      {error && <Text className="text-red-400 text-sm mt-1 ml-2">{error}</Text>}
    </Animated.View>
  );
};

const Register = () => {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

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

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    // Email validation
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email";
    }

    // Password validation
    if (!password.trim()) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    // Confirm password validation
    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords don't match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      await register(email, password);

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

      Alert.alert(
        "Registration Successful! 🎉",
        "Welcome to FitTrack! You can now sign in with your new account.",
        [
          {
            text: "Sign In Now",
            onPress: () => router.replace("/(auth)/login"),
          },
        ]
      );
    } catch (error: any) {
      console.log(error);
      let errorMessage = "Something went wrong. Please try again.";

      if (error.code === "auth/email-already-in-use") {
        errorMessage =
          "This email is already registered. Try signing in instead.";
      } else if (error.code === "auth/weak-password") {
        errorMessage =
          "Password is too weak. Please choose a stronger password.";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Please enter a valid email address.";
      }

      Alert.alert("Registration Failed", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = (password: string) => {
    if (password.length === 0) return { strength: 0, label: "", color: "" };
    if (password.length < 6)
      return { strength: 1, label: "Weak", color: "#EF4444" };
    if (password.length < 8)
      return { strength: 2, label: "Fair", color: "#F59E0B" };
    if (
      password.length >= 8 &&
      /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)
    ) {
      return { strength: 4, label: "Strong", color: "#10B981" };
    }
    return { strength: 3, label: "Good", color: "#3B82F6" };
  };

  const passwordStrength = getPasswordStrength(password);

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
              onPress={() => router.back()}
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
            className="items-center mb-8"
          >
            <View className="bg-white/20 backdrop-blur-sm p-6 rounded-3xl mb-6">
              <Ionicons name="person-add" size={48} color="white" />
            </View>
            <Text className="text-white text-3xl font-bold mb-2">
              Join FitTrack
            </Text>
            <Text className="text-white/80 text-base text-center">
              Start your fitness journey today
            </Text>
          </Animated.View>

          {/* Form */}
          <Animated.View style={{ opacity: titleAnim }}>
            <AnimatedTextInput
              icon="mail-outline"
              placeholder="Email address"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: "" }));
                }
              }}
              keyboardType="email-address"
              delay={200}
              error={errors.email}
            />

            <View className="relative">
              <AnimatedTextInput
                icon="lock-closed-outline"
                placeholder="Password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: "" }));
                  }
                }}
                secureTextEntry={!showPassword}
                delay={300}
                error={errors.password}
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

            {/* Password Strength Indicator */}
            {password.length > 0 && (
              <View className="mb-4 -mt-2">
                <View className="flex-row items-center justify-between mb-1">
                  <Text className="text-white/80 text-xs">
                    Password strength
                  </Text>
                  <Text
                    className="text-white/80 text-xs"
                    style={{ color: passwordStrength.color }}
                  >
                    {passwordStrength.label}
                  </Text>
                </View>
                <View className="h-1 bg-white/30 rounded-full">
                  <View
                    className="h-1 rounded-full"
                    style={{
                      width: `${(passwordStrength.strength / 4) * 100}%`,
                      backgroundColor: passwordStrength.color,
                    }}
                  />
                </View>
              </View>
            )}

            <View className="relative">
              <AnimatedTextInput
                icon="lock-closed-outline"
                placeholder="Confirm password"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (errors.confirmPassword) {
                    setErrors((prev) => ({ ...prev, confirmPassword: "" }));
                  }
                }}
                secureTextEntry={!showConfirmPassword}
                delay={400}
                error={errors.confirmPassword}
              />
              <TouchableOpacity
                className="absolute right-4 top-4"
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <Ionicons
                  name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#9CA3AF"
                />
              </TouchableOpacity>
            </View>

            {/* Register Button */}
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
                onPress={handleRegister}
                disabled={isLoading}
                activeOpacity={0.9}
              >
                {isLoading ? (
                  <View className="flex-row items-center justify-center">
                    <ActivityIndicator color="#3B82F6" size="small" />
                    <Text className="text-blue-600 text-lg font-semibold ml-2">
                      Creating Account...
                    </Text>
                  </View>
                ) : (
                  <Text className="text-blue-600 text-lg font-semibold text-center">
                    Create Account
                  </Text>
                )}
              </TouchableOpacity>

              {/* Login Link */}
              <View className="flex-row justify-center items-center">
                <Text className="text-white/80 text-base">
                  Already have an account?
                </Text>
                <Pressable
                  onPress={() => router.replace("/(auth)/login")}
                  className="ml-1"
                >
                  <Text className="text-white text-base font-semibold underline">
                    Sign In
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

export default Register;
