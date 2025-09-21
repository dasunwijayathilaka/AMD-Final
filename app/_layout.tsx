import { AuthProvider } from "@/context/AuthContext";
import { LoaderProvider } from "@/context/LoaderContext";
import { WorkoutProvider } from "@/context/WorkoutContext";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "./../global.css";

// Prevent auto-hiding splash screen
SplashScreen.preventAutoHideAsync();

const Layout = () => {
  useEffect(() => {
    // Hide splash screen after a brief delay for smooth transition
    const hideSplash = async () => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await SplashScreen.hideAsync();
    };
    hideSplash();
  }, []);

  return (
    <LoaderProvider>
      <AuthProvider>
        <WorkoutProvider>
          <StatusBar style="auto" />
          <Slot />
        </WorkoutProvider>
      </AuthProvider>
    </LoaderProvider>
  );
};

export default Layout;
