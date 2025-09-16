import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Home, Search, User, BarChart, MessageCircle } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useAuthStore } from '../store/auth-store';

export default function BottomNavigation() {
  const navigation = useNavigation();
  const route = useRoute();
  const { isAuthenticated, user } = useAuthStore();

  const currentRoute = route.name;

  const isActive = (name: string) => currentRoute === name;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.navItem, isActive('Home') && styles.activeNavItem]}
        onPress={() => navigation.navigate('Home')}
      >
        <Home 
          size={24} 
          color={isActive('Home') ? colors.primary : colors.gray} 
        />
        <Text 
          style={[
            styles.navText, 
            isActive('Home') && styles.activeNavText
          ]}
        >
          Home
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.navItem, isActive('Search') && styles.activeNavItem]}
        onPress={() => navigation.navigate('Search')}
      >
        <Search 
          size={24} 
          color={isActive('Search') ? colors.primary : colors.gray} 
        />
        <Text 
          style={[
            styles.navText, 
            isActive('Search') && styles.activeNavText
          ]}
        >
          Search
        </Text>
      </TouchableOpacity>
      
      {isAuthenticated && (
        <TouchableOpacity
          style={[styles.navItem, isActive('Dashboard') && styles.activeNavItem]}
          onPress={() => navigation.navigate(user?.userType !== 'Member' ? 'ProfessionalDashboard' : 'Dashboard')}
        >
          <BarChart 
            size={24} 
            color={isActive('Dashboard') || isActive('ProfessionalDashboard') ? colors.primary : colors.gray} 
          />
          <Text 
            style={[
              styles.navText, 
              (isActive('Dashboard') || isActive('ProfessionalDashboard')) && styles.activeNavText
            ]}
          >
            Dashboard
          </Text>
        </TouchableOpacity>
      )}
      
      {isAuthenticated && (
        <TouchableOpacity
          style={[styles.navItem, isActive('HealthChat') && styles.activeNavItem]}
          onPress={() => navigation.navigate('HealthChat')}
        >
          <MessageCircle 
            size={24} 
            color={isActive('HealthChat') ? colors.primary : colors.gray} 
          />
          <Text 
            style={[
              styles.navText, 
              isActive('HealthChat') && styles.activeNavText
            ]}
          >
            Chat
          </Text>
        </TouchableOpacity>
      )}
      
      <TouchableOpacity
        style={[styles.navItem, (isActive('Account') || isActive('Profile') || isActive('Login')) && styles.activeNavItem]}
        onPress={() => navigation.navigate(isAuthenticated ? 'Profile' : 'Login')}
      >
        <User 
          size={24} 
          color={(isActive('Account') || isActive('Profile') || isActive('Login')) ? colors.primary : colors.gray} 
        />
        <Text 
          style={[
            styles.navText, 
            (isActive('Account') || isActive('Profile') || isActive('Login')) && styles.activeNavText
          ]}
        >
          {isAuthenticated ? 'Profile' : 'Account'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  activeNavItem: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  navText: {
    fontSize: 12,
    marginTop: 4,
    color: colors.gray,
  },
  activeNavText: {
    color: colors.primary,
    fontWeight: '500',
  },
});
