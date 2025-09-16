import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Clock } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useSearchStore } from '../store/search-store';
import { ProfessionType } from '../types';

export default function RecentSearches() {
  const { recentSearches, setProfessionFilter, performSearch } = useSearchStore();
  
  if (recentSearches.length === 0) {
    return null;
  }
  
  const handleSearchSelect = (search: string) => {
    setProfessionFilter(search as ProfessionType);
    performSearch();
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Clock size={16} color={colors.textLight} />
        <Text style={styles.headerText}>Recent Searches</Text>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {recentSearches.map((search, index) => (
          <TouchableOpacity
            key={index}
            style={styles.searchItem}
            onPress={() => handleSearchSelect(search)}
          >
            <Text style={styles.searchText}>{search}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerText: {
    fontSize: 14,
    color: colors.textLight,
    marginLeft: 6,
  },
  scrollContent: {
    paddingRight: 16,
  },
  searchItem: {
    backgroundColor: colors.grayLight,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  searchText: {
    fontSize: 14,
    color: colors.text,
  },
});
