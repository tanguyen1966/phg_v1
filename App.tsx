import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './app/(tabs)/index';
import SearchScreen from './app/(tabs)/search';
import AccountScreen from './app/(tabs)/account';
import LoginScreen from './app/login';
import DashboardScreen from './app/dashboard';
import CalendarScreen from './app/calendar';
import HealthNewsScreen from './app/health-news';
import HealthChatScreen from './app/health-chat';
import HealthAnalysisScreen from './app/health-analysis';
import HealthProgramScreen from './app/health-program';
import ProfessionalDashboardScreen from './app/professional-dashboard';
import LeadsDashboardScreen from './app/leads-dashboard';
import LeadDetailsScreen from './app/lead-details';
import CreateLeadScreen from './app/create-lead';
import LeadsSearchScreen from './app/leads-search';
import { Activity, Search, User } from 'lucide-react-native';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: ({ color, size }) => <Activity color={color} size={size} /> }} />
      <Tab.Screen name="Search" component={SearchScreen} options={{ tabBarIcon: ({ color, size }) => <Search color={color} size={size} /> }} />
      <Tab.Screen name="Account" component={AccountScreen} options={{ tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="Calendar" component={CalendarScreen} />
        <Stack.Screen name="HealthNews" component={HealthNewsScreen} />
        <Stack.Screen name="HealthChat" component={HealthChatScreen} />
        <Stack.Screen name="HealthAnalysis" component={HealthAnalysisScreen} />
        <Stack.Screen name="HealthProgram" component={HealthProgramScreen} />
        <Stack.Screen name="ProfessionalDashboard" component={ProfessionalDashboardScreen} />
        <Stack.Screen name="LeadsDashboard" component={LeadsDashboardScreen} />
        <Stack.Screen name="LeadDetails" component={LeadDetailsScreen} />
        <Stack.Screen name="CreateLead" component={CreateLeadScreen} />
        <Stack.Screen name="LeadsSearch" component={LeadsSearchScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

