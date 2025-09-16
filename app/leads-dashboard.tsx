import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Alert, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Search, Filter, Eye, ArrowLeft, Download, RefreshCw, Plus } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { leadsAPI } from '../services/api';
import { Lead } from '../types/index';
import { useAuthStore } from '../store/auth-store';

export default function LeadsDashboardScreen() {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    fetchLeads();
  }, []);
  
  useEffect(() => {
    if (searchQuery) {
      const filtered = leads.filter(lead => 
        lead.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (Array.isArray(lead.healthInterests) && lead.healthInterests.some(interest => 
          interest.toLowerCase().includes(searchQuery.toLowerCase())
        ))
      );
      setFilteredLeads(filtered);
    } else {
      filterLeads(selectedFilter);
    }
  }, [searchQuery, leads, selectedFilter]);
  
  const fetchLeads = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('Starting to fetch leads...');
      const data = await leadsAPI.getLeads();
      console.log('Raw data from Django:', data);
      console.log('Sample lead healthInterests:', data[0]?.healthInterests);
      
      setLeads(data);
      setFilteredLeads(data);
    } catch (err) {
      console.error('Failed to load leads:', err);
      console.error('Error type:', typeof err);
      console.error('Error message:', err.message);
      console.error('Error stack:', err.stack);
      
      // Provide more specific error messages based on the error type
      let errorMessage = 'Failed to load leads. Please try again.';
      
      if (err.message && err.message.includes('JSON')) {
        errorMessage = 'Error parsing leads data. Please contact support.';
      } else if (err.message && err.message.includes('Authentication')) {
        errorMessage = 'Authentication failed. Please log in again.';
      } else if (err.message && err.message.includes('API error')) {
        errorMessage = 'Server error. Please try again later.';
      }
      
      setError(errorMessage);
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };
  
  const filterLeads = (filter: string) => {
    setSelectedFilter(filter);
    
    if (filter === 'all') {
      setFilteredLeads(leads);
    } else {
      const filtered = leads.filter(lead => 
        Array.isArray(lead.healthInterests) && lead.healthInterests.includes(filter)
      );
      setFilteredLeads(filtered);
    }
  };
  
  const handleViewDetails = (leadId: string) => {
    const selectedLead = leads.find(lead => lead.id === leadId);
    if (selectedLead) {
      navigation.navigate('LeadDetails', {
        id: selectedLead.id,
        firstName: selectedLead.firstName,
        lastName: selectedLead.lastName,
        email: selectedLead.email,
        phone: selectedLead.phone,
        address: selectedLead.address,
        city: selectedLead.city,
        state: selectedLead.state,
        zipCode: selectedLead.zipCode,
        healthInterests: JSON.stringify(selectedLead.healthInterests || []),
        status: selectedLead.status,
        source: selectedLead.source,
        notes: selectedLead.notes || '',
        createdAt: selectedLead.createdAt,
        lastContactedAt: selectedLead.lastContactedAt || ''
      });
    }
  };
  
  const handleCreateLead = () => {
    navigation.navigate('CreateLead');
  };
  
  const handleExportData = async () => {
    try {
      await leadsAPI.exportLeads();
      Alert.alert('Success', 'Leads data exported successfully');
    } catch (err) {
      console.error('Failed to export leads:', err);
      Alert.alert('Error', 'Failed to export leads data');
    }
  };
  
  const renderHeader = () => (
    <View style={styles.tableHeader}>
      <Text style={[styles.headerCell, { flex: 1.5 }]}>Name</Text>
      <Text style={[styles.headerCell, { flex: 2 }]}>Address</Text>
      <Text style={[styles.headerCell, { flex: 1.5 }]}>Interests</Text>
      <Text style={[styles.headerCell, { flex: 0.8 }]}>Action</Text>
    </View>
  );

  const renderLeadItem = ({ item }: { item: Lead }) => {
    console.log('Lead item:', item);
    console.log('Health interests:', item.healthInterests);
    return (
      <View style={styles.tableRow}>
        <View style={[styles.cell, { flex: 1.5 }]}>
          <Text style={styles.nameText}>{item.firstName} {item.lastName}</Text>
        </View>
        <View style={[styles.cell, { flex: 2 }]}>
          <Text style={styles.addressText} numberOfLines={1}>{item.address}</Text>
        </View>
        <View style={[styles.cell, { flex: 1.5 }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {item.healthInterests?.map((interest, index) => (
              <View key={index} style={[styles.interestBadge, index > 0 && { marginLeft: 4 }]}>
                <Text style={styles.interestText}>{interest}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
        <View style={[styles.cell, { flex: 0.8 }]}>
          <TouchableOpacity 
            style={styles.viewButton}
            onPress={() => handleViewDetails(item.id)}
          >
            <Eye size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  
  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateTitle}>No leads found</Text>
      <Text style={styles.emptyStateText}>
        {searchQuery ? 'Try a different search term' : 'New leads will appear here'}
      </Text>
      <TouchableOpacity 
        style={styles.refreshButton}
        onPress={fetchLeads}
      >
        <RefreshCw size={16} color={colors.white} />
        <Text style={styles.refreshButtonText}>Refresh</Text>
      </TouchableOpacity>
    </View>
  );
  
  const renderErrorState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateTitle}>Error Loading Leads</Text>
      <Text style={styles.emptyStateText}>{error}</Text>
      <TouchableOpacity 
        style={styles.refreshButton}
        onPress={fetchLeads}
      >
        <RefreshCw size={16} color={colors.white} />
        <Text style={styles.refreshButtonText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );
  
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Leads Dashboard</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('CreateLead')}
        >
          <Plus size={24} color={colors.white} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Search size={20} color={colors.textLight} style={styles.searchIcon} />
          <TouchableOpacity
            style={styles.searchInput}
            onPress={() => navigation.navigate('LeadsSearch')}
          >
            <Text style={styles.searchPlaceholder}>Search leads...</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Filter size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>
      
      {showFilters && (
        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity 
              style={[
                styles.filterChip,
                selectedFilter === 'all' && styles.activeFilterChip
              ]}
              onPress={() => filterLeads('all')}
            >
              <Text style={[
                styles.filterChipText,
                selectedFilter === 'all' && styles.activeFilterChipText
              ]}>All</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[
                styles.filterChip,
                selectedFilter === 'Fitness' && styles.activeFilterChip
              ]}
              onPress={() => filterLeads('Fitness')}
            >
              <Text style={[
                styles.filterChipText,
                selectedFilter === 'Fitness' && styles.activeFilterChipText
              ]}>Fitness</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[
                styles.filterChip,
                selectedFilter === 'Nutrition' && styles.activeFilterChip
              ]}
              onPress={() => filterLeads('Nutrition')}
            >
              <Text style={[
                styles.filterChipText,
                selectedFilter === 'Nutrition' && styles.activeFilterChipText
              ]}>Nutrition</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[
                styles.filterChip,
                selectedFilter === 'Yoga' && styles.activeFilterChip
              ]}
              onPress={() => filterLeads('Yoga')}
            >
              <Text style={[
                styles.filterChipText,
                selectedFilter === 'Yoga' && styles.activeFilterChipText
              ]}>Yoga</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[
                styles.filterChip,
                selectedFilter === 'Mental Health' && styles.activeFilterChip
              ]}
              onPress={() => filterLeads('Mental Health')}
            >
              <Text style={[
                styles.filterChipText,
                selectedFilter === 'Mental Health' && styles.activeFilterChipText
              ]}>Mental Health</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}
      
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{leads.length}</Text>
          <Text style={styles.statLabel}>Total Leads</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {leads.filter(lead => lead.status === 'New').length}
          </Text>
          <Text style={styles.statLabel}>New</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {leads.filter(lead => lead.status === 'Contacted').length}
          </Text>
          <Text style={styles.statLabel}>Contacted</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {leads.filter(lead => lead.status === 'Converted').length}
          </Text>
          <Text style={styles.statLabel}>Converted</Text>
        </View>
      </View>
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        renderErrorState()
      ) : (
        <FlatList
          data={filteredLeads}
          keyExtractor={(item) => item.id}
          renderItem={renderLeadItem}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#734f96',
    paddingTop: Platform.OS === 'android' ? 40 : 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.white,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
    shadowColor: colors.textLight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
  },
  searchPlaceholder: {
    color: colors.textLight,
    fontSize: 16,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
    shadowColor: colors.textLight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  filtersContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.white,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeFilterChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    color: colors.textDark,
    fontWeight: '500',
  },
  activeFilterChipText: {
    color: colors.white,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: colors.textLight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textLight,
    marginTop: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerCell: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cell: {
    justifyContent: 'center',
  },
  nameText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textDark,
  },
  addressText: {
    fontSize: 14,
    color: colors.text,
  },
  interestBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  interestText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
  viewButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: 20,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  refreshButtonText: {
    color: colors.white,
    fontWeight: '500',
    marginLeft: 8,
  },
});
