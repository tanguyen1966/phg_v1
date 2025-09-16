import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, MapPin, ChevronDown, Check, ArrowLeft } from 'lucide-react-native';
import { useSearchStore } from '../../store/search-store';
import { colors } from '../../constants/colors';
import ProfessionalCard from '../../components/ProfessionalCard';
import { ProfessionType } from '../../types';
import Logo from '../../components/Logo';

export default function SearchScreen({ navigation }) {
  const { 
    searchResults, 
    searchTerm, 
    professionFilter,
    locationValue,
    setProfessionFilter,
    setLocationValue,
    setSearchTerm,
    setIsLoading,
    isLoading,
    setSearchResults
  } = useSearchStore();
  
  const [showProfessionDropdown, setShowProfessionDropdown] = useState(false);
  
  const professionTypes: ProfessionType[] = [
    'All',
    'Personal Trainer',
    'Nutritionist',
    'Yoga Instructor',
    'Physical Therapist',
    'Massage Therapist'
  ];
  
  useEffect(() => {
    // Initial search when component mounts
    fetchExperts();
  }, []);
  
  // Function to fetch experts from Django API
  const fetchExperts = async () => {
    try {
      setIsLoading(true);
      console.log("Search Results useEffect", searchTerm, professionFilter);
          
      let apiUrl = 'https://www.pophealthgenius.com/api/healthexpertgroupretrieve/';
      
      // Only add the itemname parameter if professionFilter is not 'All' and not empty
      if (professionFilter && professionFilter !== 'All') {
        apiUrl += `?itemname=${encodeURIComponent(professionFilter)}`;
      }
      
      // Add location filter if provided
      if (locationValue) {
        const separator = apiUrl.includes('?') ? '&' : '?';
        apiUrl += `${separator}location=${encodeURIComponent(locationValue)}`;
      }
      
      // Add search term if provided
      if (searchTerm) {
        const separator = apiUrl.includes('?') ? '&' : '?';
        apiUrl += `${separator}search=${encodeURIComponent(searchTerm)}`;
      }
      
      console.log("Fetching from API:", apiUrl);
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Search Results from API:", data);
      
      // Set the search results with the fetched data
      if (Array.isArray(data)) {
        setSearchResults(data);
      } else {
        console.error('Unexpected API response format:', data);
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Error fetching experts:', error);
      Alert.alert('Search Error', 'Unable to complete your search. Please try again.');
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSearch = async () => {
    fetchExperts();
  };
  
  const handleProfessionSelect = (profession: ProfessionType) => {
    setProfessionFilter(profession);
    setShowProfessionDropdown(false);
    // Don't immediately search - let the user decide when to search
  };
  
  const handleCardPress = (id: string) => {
    navigation.navigate('ProfessionalDetails', { id });
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['right', 'left', 'top']}>
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Search size={20} color={colors.gray} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or keyword"
            value={searchTerm}
            onChangeText={setSearchTerm}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
        </View>
        
        <View style={styles.filtersContainer}>
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Profession</Text>
            <TouchableOpacity 
              style={styles.dropdown}
              onPress={() => setShowProfessionDropdown(!showProfessionDropdown)}
            >
              <Text style={styles.dropdownText}>
                {professionFilter === 'All' ? 'All Professions' : professionFilter || 'Select Profession'}
              </Text>
              <ChevronDown size={16} color={colors.gray} />
            </TouchableOpacity>
            
            {showProfessionDropdown && (
              <View style={[styles.dropdownMenu, Platform.OS === 'web' ? styles.dropdownMenuWeb : null]}>
                {professionTypes.map((profession) => (
                  <TouchableOpacity
                    key={profession}
                    style={[
                      styles.dropdownItem,
                      profession === professionFilter && styles.activeDropdownItemBg
                    ]}
                    onPress={() => handleProfessionSelect(profession)}
                  >
                    <Text 
                      style={[
                        styles.dropdownItemText,
                        profession === professionFilter && styles.activeDropdownItemText
                      ]}
                    >
                      {profession === 'All' ? 'All Professions' : profession}
                    </Text>
                    {profession === professionFilter && (
                      <Check size={16} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
          
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Location</Text>
            <View style={styles.locationInputContainer}>
              <MapPin size={16} color={colors.gray} style={styles.locationIcon} />
              <TextInput
                style={styles.locationInput}
                placeholder="Enter city, state or zipcode"
                value={locationValue}
                onChangeText={setLocationValue}
                onSubmitEditing={handleSearch}
              />
            </View>
          </View>
        </View>
        
        <TouchableOpacity 
          style={styles.searchButton}
          onPress={handleSearch}
        >
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsTitle}>
          {searchResults.length} {searchResults.length === 1 ? 'Professional' : 'Professionals'} Found
        </Text>
        
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Searching for professionals...</Text>
          </View>
        ) : (
          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.id ? item.id.toString() : Math.random().toString()}
            renderItem={({ item }) => (
              <ProfessionalCard 
                professional={item} 
                onPress={() => handleCardPress(item.id)}
              />
            )}
            contentContainerStyle={styles.resultsList}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={() => (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No professionals found matching your criteria.</Text>
                <Text style={styles.emptySubtext}>Try adjusting your search filters.</Text>
              </View>
            )}
          />
        )}
      </View>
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
  searchContainer: {
    padding: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: colors.text,
  },
  filtersContainer: {
    marginBottom: 16,
    zIndex: 1000, // Ensure filters are above other elements
  },
  filterGroup: {
    marginBottom: 12,
    position: 'relative', // For absolute positioning of dropdown
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textDark,
    marginBottom: 6,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    zIndex: 1001, // Higher than container
  },
  dropdownText: {
    fontSize: 16,
    color: colors.text,
  },
  dropdownMenu: {
    position: 'absolute',
    top: 74,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 1002, // Higher than dropdown button
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownMenuWeb: {
    position: 'absolute',
    zIndex: 9999,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  activeDropdownItemBg: {
    backgroundColor: colors.grayLight,
  },
  dropdownItemText: {
    fontSize: 16,
    color: colors.text,
  },
  activeDropdownItemText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  locationInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  locationIcon: {
    marginRight: 8,
  },
  locationInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: colors.text,
  },
  searchButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  searchButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultsContainer: {
    flex: 1,
    padding: 16,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 16,
  },
  resultsList: {
    paddingBottom: 80, // Add padding for bottom navigation
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textLight,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
  },
});
