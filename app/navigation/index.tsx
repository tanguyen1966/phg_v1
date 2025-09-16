import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Import your screens
import LoginScreen from '../login';
import DashboardScreen from '../dashboard';
import ProfessionalDashboardScreen from '../professional-dashboard';
import Account from '../components/Account';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="login"
        screenOptions={{
          headerShown: false
        }}
      >
        <Stack.Screen name="login" component={LoginScreen} />
        <Stack.Screen name="dashboard" component={DashboardScreen} />
        <Stack.Screen 
          name="professional-dashboard" 
          component={ProfessionalDashboardScreen} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default AppNavigator; 