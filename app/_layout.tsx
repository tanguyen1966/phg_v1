import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useFonts } from "expo-font";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Platform } from "react-native";
import { ErrorBoundary } from "./error-boundary";
import { useAuthStore } from "../store/auth-store";

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: "(tabs)",
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) {
      console.error(error);
      throw error;
    }
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ErrorBoundary>
      <RootLayoutNav />
    </ErrorBoundary>
  );
}

function RootLayoutNav() {
  const { isAuthenticated, user } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    console.log("Auth state changed:", { isAuthenticated, usergroup: user?.usergroup, segments });
    
    // Only check authentication for protected routes
    // Main tabs and profile are accessible without authentication
    // Only dashboard is protected
    const inProtectedGroup = segments[0] === "dashboard" || 
                             segments[0] === "calendar" || 
                             segments[0] === "health-news" || 
                             segments[0] === "health-analysis" ||
                             segments[0] === "health-chat" ||
                             segments[0] === "health-checklist" ||
                             segments[0] === "health-program";
    
    // Check if user is trying to access professional dashboard
    const inProfessionalGroup = segments[0] === "professional-dashboard" ||
                                segments[0] === "leads-dashboard" ||
                                segments[0] === "lead-details" ||
                                segments[0] === "create-lead";
    
    if (!isAuthenticated && (inProtectedGroup || inProfessionalGroup)) {
      // Redirect to the login page if trying to access protected routes
      console.log("Not authenticated, redirecting to login");
      router.replace("/login");
      return;
    }
    
    // Check if user is a professional (non-member)
    const isProfessional = user?.usergroup && 
                          (user.usergroup.includes('Trainer') || 
                           user.usergroup.includes('Yoga') || 
                           user.usergroup.includes('Nutritionist'));
    
    console.log("Is professional:::::::::", isProfessional);
    
    // Redirect professionals to their dashboard
    if (isAuthenticated && isProfessional && segments[0] === "dashboard") {
      console.log("Professional trying to access member dashboard, redirecting to professional dashboard");
      // Use push instead of replace to ensure proper navigation
      router.push("/professional-dashboard");
      return;
    }
    
    // Redirect members to regular dashboard
    if (isAuthenticated && !isProfessional && segments[0] === "professional-dashboard") {
      console.log("Member trying to access professional dashboard, redirecting to member dashboard");
      router.push("/dashboard");
      return;
    }
    
    // Only professionals can access leads dashboard
    if (isAuthenticated && !isProfessional && 
        (segments[0] === "leads-dashboard" || segments[0] === "lead-details" || segments[0] === "create-lead")) {
      console.log("Member trying to access leads dashboard, redirecting to member dashboard");
      router.push("/dashboard");
      return;
    }
  }, [isAuthenticated, segments, user]);

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="modal" options={{ presentation: "modal" }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
      <Stack.Screen name="subscription" options={{ headerShown: false }} />
      <Stack.Screen name="dashboard" options={{ headerShown: false }} />
      <Stack.Screen name="professional-dashboard" options={{ headerShown: false }} />
      <Stack.Screen name="leads-dashboard" options={{ headerShown: false }} />
      <Stack.Screen name="lead-details" options={{ headerShown: false }} />
      <Stack.Screen name="create-lead" options={{ headerShown: false }} />
      <Stack.Screen name="calendar" options={{ headerShown: false }} />
      <Stack.Screen name="health-news" options={{ headerShown: false }} />
      <Stack.Screen name="health-analysis" options={{ headerShown: false }} />
      <Stack.Screen name="health-chat" options={{ headerShown: false }} />
      <Stack.Screen name="health-checklist" options={{ headerShown: false }} />
      <Stack.Screen name="health-program" options={{ headerShown: false }} />
      <Stack.Screen name="professional-details" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ headerShown: false }} />
      <Stack.Screen name="chats" options={{ headerShown: false }} />
      <Stack.Screen name="user-chat" options={{ headerShown: false }} />
      <Stack.Screen name="contacts" options={{ headerShown: false }} />
    </Stack>
  );
}
