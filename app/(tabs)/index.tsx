import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Heart, Activity } from 'lucide-react-native';
import { colors } from '../../constants/colors';
import { useSearchStore } from '../../store/search-store';
import Logo from '../../components/Logo';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export default function HomeScreen({ navigation }: { navigation: NativeStackNavigationProp<any> }) {
  const { setProfessionFilter, setLocationValue, performSearch } = useSearchStore();
  
  const handleCategoryPress = (profession: any) => {
    setProfessionFilter(profession);
    setLocationValue('');
    performSearch();
    navigation.navigate('Search');
  };
  
  const handleSearchPress = () => {
    navigation.navigate('Search');
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['right', 'left', 'top']}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Find Health & Fitness</Text>
          <Text style={styles.subtitle}>Professionals Near You</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.searchContainer}
          onPress={handleSearchPress}
        >
          <Text style={styles.searchPrompt}>
            Search for fitness professionals by category or location
          </Text>
          <View style={styles.searchButton}>
            <Text style={styles.searchButtonText}>Tap to search</Text>
          </View>
        </TouchableOpacity>
        
        <View style={styles.categoriesContainer}>
          <Text style={styles.sectionTitle}>Browse Categories</Text>
          
          <View style={styles.categories}>
            <TouchableOpacity 
              style={styles.categoryCard}
              onPress={() => handleCategoryPress('Personal Trainer')}
            >
              <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
                <Activity size={24} color={colors.primary} strokeWidth={2.5} />
              </View>
              <Text style={styles.categoryTitle}>Personal Trainers</Text>
              <Text style={styles.categoryDescription}>
                Expert guidance for your fitness journey
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.categoryCard}
              onPress={() => handleCategoryPress('Nutritionist')}
            >
              <View style={[styles.iconContainer, { backgroundColor: colors.secondaryLight }]}>
                <Search size={24} color={colors.secondary} strokeWidth={2.5} />
              </View>
              <Text style={styles.categoryTitle}>Nutritionists</Text>
              <Text style={styles.categoryDescription}>
                Personalized nutrition plans and advice
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.categoryCard}
              onPress={() => handleCategoryPress('Yoga Instructor')}
            >
              <View style={[styles.iconContainer, { backgroundColor: '#E1BEE7' }]}>
                <Heart size={24} color="#8E24AA" strokeWidth={2.5} />
              </View>
              <Text style={styles.categoryTitle}>Yoga Instructors</Text>
              <Text style={styles.categoryDescription}>
                Mind-body wellness through yoga practice
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.featuredSection}>
          <Text style={styles.sectionTitle}>Why Choose Our Professionals?</Text>
          
          <View style={styles.featuredCard}>
            <View style={styles.featuredContent}>
              <Text style={styles.featuredTitle}>Verified Experts</Text>
              <Text style={styles.featuredDescription}>
                All professionals are verified and have proven experience in their field.
              </Text>
            </View>
          </View>
          
          <View style={styles.featuredCard}>
            <View style={styles.featuredContent}>
              <Text style={styles.featuredTitle}>Personalized Approach</Text>
              <Text style={styles.featuredDescription}>
                Get customized plans tailored to your specific health and fitness goals.
              </Text>
            </View>
          </View>
          
          <TouchableOpacity 
            style={styles.featuredCard}
            onPress={() => navigation.navigate('HealthProgram')}
          >
            <View style={styles.featuredContent}>
              <Text style={styles.featuredTitle}>Health Program</Text>
              <Text style={styles.featuredDescription}>
                Explore our comprehensive health programs designed for your wellness journey.
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  logoContainer: {
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  scrollContent: {
    paddingBottom: 80, // Add padding for bottom navigation
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  subtitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 16,
  },
  searchContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchPrompt: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 12,
  },
  searchButton: {
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  searchButtonText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  categoriesContainer: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 16,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    width: '48%',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 12,
    color: colors.textLight,
  },
  featuredSection: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  featuredCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  featuredContent: {
    padding: 16,
  },
  featuredTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 8,
  },
  featuredDescription: {
    fontSize: 14,
    color: colors.textLight,
    lineHeight: 20,
  },
});
