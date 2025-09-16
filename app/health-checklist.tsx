import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import {
  ArrowLeft,
  CheckSquare,
  Clock,
  AlertCircle,
  Calendar,
  Plus,
  Filter,
  X,
  Edit3,
  Save,
  Trash2
} from 'lucide-react-native';
import { colors } from '../constants/colors';
import { healthChecklistAPI } from '../services/api';
import { useAuthStore } from '../store/auth-store';
// Updated interface to match Django data structure
interface HealthChecklistItem {
  id: string | number;
  age_group: string;
  checklisttype: string; // This is the type field in the UI
  checkmark: string; // "True" or "False" as string
  comments: string; // This is the notes field in the UI
  description: string;
  frequency: string;
  gender: string;
  last_date_completed: string; // This is the lastCompleted field in the UI
  username: string;
  validTs: string; // This can be used for nextDue
  
  // Derived fields for UI
  status?: 'Completed' | 'Upcoming' | 'Overdue';
  lastCompleted?: string;
  nextDue?: string;
  notes?: string;
  type?: string;
  
  // Unique identifier for React keys
  uniqueId?: string;
}

export default function HealthChecklistScreen() {
  const router = useRouter();
  const [checklist, setChecklist] = useState<HealthChecklistItem[]>([]);
  const [filteredChecklist, setFilteredChecklist] = useState<HealthChecklistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<HealthChecklistItem['status'] | null>(null);
  const { user } = useAuthStore();
  
  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<HealthChecklistItem | null>(null);
  const [notes, setNotes] = useState('');
  const [completionDate, setCompletionDate] = useState('');
  
  // Process the raw data from Django to match our UI needs
  const processChecklistData = (data: any[]): HealthChecklistItem[] => {
    return data.map(item => {
      // Determine status based on checkmark and dates
      let status: HealthChecklistItem['status'] = 'Upcoming'; 
      
      if (item.checkmark === "True") {
        status = 'Completed';
      } else {
        // Check if it's overdue based on validTs
        const today = new Date();
        const nextDueDate = new Date(item.validTs);
        
        if (nextDueDate < today && item.last_date_completed === "9999-12-31") {
          status = 'Overdue';
        }
      }
      
      // Format the lastCompleted date
      let lastCompleted = null;
      if (item.last_date_completed && item.last_date_completed !== "9999-12-31") {
        lastCompleted = item.last_date_completed;
      }
      
      // Calculate next due date based on frequency and last completed
      let nextDue = item.validTs;
      if (nextDue === "9999-12-31T00:00:00Z") {
        nextDue = null;
      }
      
      // Create a unique identifier for this item
      const uniqueId = `${item.id}-${item.description}`;
      
      return {
        ...item,
        status,
        lastCompleted,
        nextDue,
        notes: item.comments,
        type: item.checklisttype, // Map checklisttype to type for UI
        uniqueId
      };
    });
  };
  
  // Fetch checklist data
  const fetchChecklist = useCallback(async (showRefresh = false) => {
    if (showRefresh) setIsRefreshing(true);
    else setIsLoading(true);
    
    setError('');
    
    try {
      const data = await healthChecklistAPI.getChecklist();
      
      // Process the data to match our UI needs
      const processedData = processChecklistData(data);
      
      setChecklist(processedData);
      setFilteredChecklist(processedData);
    } catch (err: any) {
      setError(err.message || 'Failed to load health checklist');
      console.error('Health checklist error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);
  
  // Initial data fetch
  useEffect(() => {
    fetchChecklist();
  }, [fetchChecklist]);
  
  // Apply filters
  useEffect(() => {
    let filtered = [...checklist];
    
    if (activeFilter) {
      filtered = filtered.filter(item => item.type === activeFilter);
    }
    
    if (statusFilter) {
      filtered = filtered.filter(item => item.status === statusFilter);
    }
    
    setFilteredChecklist(filtered);
  }, [checklist, activeFilter, statusFilter]);
  
  const handleRefresh = () => {
    fetchChecklist(true);
  };
  
  const handleFilterByType = (type: string | null) => {
    setActiveFilter(type === activeFilter ? null : type);
  };
  
  const handleFilterByStatus = (status: HealthChecklistItem['status'] | null) => {
    setStatusFilter(status === statusFilter ? null : status);
  };
  
  const handleUpdateItem = (item: HealthChecklistItem) => {
    setSelectedItem(item);
    setNotes(item.notes || item.comments || '');
    setCompletionDate(item.lastCompleted || item.last_date_completed || new Date().toISOString().split('T')[0]);
    setModalVisible(true);
  };
  
  const handleSaveUpdate = async () => {
    if (!selectedItem) return;
    console.log("Selected item:", selectedItem);
    try {
      const today = new Date().toISOString().split('T')[0]; // Format as YYYY-MM-DD
      
      // Prepare the update payload for Django API
      const updatePayload = {
        username: user?.username,
        gender: selectedItem.gender || '',
        age_group: selectedItem.age_group || '',
        last_date_completed: today,
        check_mark: "True", // Mark as completed
        comments: notes,
        checklisttype: selectedItem.type,
        description: selectedItem.description,
        validTs: '9999-12-31T00:00:00Z'
      };
      console.log("Update payload:", updatePayload);
      const response = await fetch('https://www.pophealthgenius.com/api/memberhealthchecklistcreate/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatePayload)
      });

      if (!response.ok) {
        throw new Error('Failed to update checklist');
      }

      const updatedItem = await response.json();
      
      // Process the updated item to match our UI model
      const processedUpdatedItem = processChecklistData([updatedItem])[0];
      
      // Update the checklist with the updated item
      setChecklist(prevChecklist => 
        prevChecklist.map(item => 
          item.uniqueId === processedUpdatedItem.uniqueId ? processedUpdatedItem : item
        )
      );
      
      setModalVisible(false);
      Alert.alert('Success', 'Checklist item updated successfully');
    } catch (err: any) {
      console.error('Error updating checklist:', err);
      Alert.alert('Error', err.message || 'Failed to update checklist item');
    }
  };
  
  const getStatusColor = (status: HealthChecklistItem['status']) => {
    switch (status) {
      case 'Completed':
        return colors.success;
      case 'Overdue':
        return colors.error;
      case 'Upcoming':
        return colors.warning;
      default:
        return colors.textLight;
    }
  };
  
  const getStatusIcon = (status: HealthChecklistItem['status']) => {
    switch (status) {
      case 'Completed':
        return <CheckSquare size={18} color={colors.success} />;
      case 'Overdue':
        return <AlertCircle size={18} color={colors.error} />;
      case 'Upcoming':
        return <Clock size={18} color={colors.warning} />;
      default:
        return null;
    }
  };
  
  const formatDate = (dateString: string | null) => {
    if (!dateString || dateString === "9999-12-31" || dateString === "9999-12-31T00:00:00Z") {
      return 'Not completed';
    }
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  const renderItem = ({ item }: { item: HealthChecklistItem }) => (
    <View style={styles.checklistItem}>
      <View style={styles.checklistItemHeader}>
        <View style={styles.typeContainer}>
          <Text style={styles.typeLabel}>{item.type || item.checklisttype}</Text>
        </View>
        <View style={[styles.statusContainer, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          {getStatusIcon(item.status)}
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status}
          </Text>
        </View>
      </View>
      
      <Text style={styles.description}>{item.description}</Text>
      
      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Frequency:</Text>
          <Text style={styles.detailValue}>{item.frequency}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Last Completed:</Text>
          <Text style={styles.detailValue}>{formatDate(item.lastCompleted || item.last_date_completed)}</Text>
        </View>
      </View>
      
      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Next Due:</Text>
          <Text style={styles.detailValue}>{formatDate(item.nextDue || item.validTs)}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Age Group:</Text>
          <Text style={styles.detailValue}>{item.age_group}</Text>
        </View>
      </View>
      
      {(item.notes || item.comments) ? (
        <View style={styles.notesContainer}>
          <Text style={styles.notesLabel}>Notes:</Text>
          <Text style={styles.notesText}>{item.notes || item.comments}</Text>
        </View>
      ) : null}
      
      <TouchableOpacity 
        style={styles.updateButton}
        onPress={() => handleUpdateItem(item)}
      >
        <Edit3 size={16} color={colors.white} />
        <Text style={styles.updateButtonText}>Update</Text>
      </TouchableOpacity>
    </View>
  );
  
  const renderFilterChips = () => {
    // Extract unique types from the checklist
    const types = Array.from(new Set(checklist.map(item => item.type || item.checklisttype)));
    
    return (
      <View style={styles.filtersContainer}>
        <Text style={styles.filtersTitle}>Filter by Type:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsContainer}>
          {types.map(type => (
            <TouchableOpacity
              key={type}
              style={[
                styles.filterChip,
                activeFilter === type && styles.activeFilterChip
              ]}
              onPress={() => handleFilterByType(type)}
            >
              <Text style={[
                styles.filterChipText,
                activeFilter === type && styles.activeFilterChipText
              ]}>
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        
        <Text style={[styles.filtersTitle, { marginTop: 12 }]}>Filter by Status:</Text>
        <View style={styles.statusFiltersContainer}>
          <TouchableOpacity
            style={[
              styles.statusFilterChip,
              statusFilter === 'Completed' && styles.activeStatusFilterChip,
              { backgroundColor: statusFilter === 'Completed' ? colors.success + '30' : colors.success + '10' }
            ]}
            onPress={() => handleFilterByStatus('Completed')}
          >
            <CheckSquare size={16} color={colors.success} />
            <Text style={styles.statusFilterText}>Completed</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.statusFilterChip,
              statusFilter === 'Upcoming' && styles.activeStatusFilterChip,
              { backgroundColor: statusFilter === 'Upcoming' ? colors.warning + '30' : colors.warning + '10' }
            ]}
            onPress={() => handleFilterByStatus('Upcoming')}
          >
            <Clock size={16} color={colors.warning} />
            <Text style={styles.statusFilterText}>Upcoming</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.statusFilterChip,
              statusFilter === 'Overdue' && styles.activeStatusFilterChip,
              { backgroundColor: statusFilter === 'Overdue' ? colors.error + '30' : colors.error + '10' }
            ]}
            onPress={() => handleFilterByStatus('Overdue')}
          >
            <AlertCircle size={16} color={colors.error} />
            <Text style={styles.statusFilterText}>Overdue</Text>
          </TouchableOpacity>
        </View>
        
        {(activeFilter || statusFilter) && (
          <TouchableOpacity
            style={styles.clearFiltersButton}
            onPress={() => {
              setActiveFilter(null);
              setStatusFilter(null);
            }}
          >
            <X size={16} color={colors.primary} />
            <Text style={styles.clearFiltersText}>Clear Filters</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };
  
  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading health checklist...</Text>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={styles.container} edges={['right', 'left', 'top']}>
      <Stack.Screen 
        options={{
          title: 'Health Checklist',
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <ArrowLeft size={24} color={colors.text} />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity style={styles.filterButton}>
              <Filter size={20} color={colors.primary} />
            </TouchableOpacity>
          ),
        }} 
      />
      
      <FlatList
        data={filteredChecklist}
        renderItem={renderItem}
        keyExtractor={item => item.uniqueId || `${item.id}-${item.description}`}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderFilterChips}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {error ? error : 'No checklist items found'}
            </Text>
            {error && (
              <TouchableOpacity 
                style={styles.retryButton}
                onPress={() => fetchChecklist()}
              >
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            )}
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
          />
        }
      />
      
      {/* Update Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Update Checklist Item</Text>
                <TouchableOpacity 
                  style={styles.modalCloseButton}
                  onPress={() => setModalVisible(false)}
                >
                  <X size={24} color={colors.text} />
                </TouchableOpacity>
              </View>
              
              {selectedItem && (
                <View style={styles.modalContent}>
                  <Text style={styles.modalItemTitle}>{selectedItem.description}</Text>
                  <Text style={styles.modalItemType}>
                    {selectedItem.type || selectedItem.checklisttype} • {selectedItem.frequency}
                  </Text>
                  
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Completion Date</Text>
                    <View style={styles.dateContainer}>
                      <Calendar size={20} color={colors.primary} />
                      <Text style={styles.dateText}>Today</Text>
                    </View>
                  </View>
                  
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Notes</Text>
                    <TextInput
                      style={styles.notesInput}
                      value={notes}
                      onChangeText={setNotes}
                      placeholder="Add notes about this checklist item"
                      multiline
                      numberOfLines={4}
                      textAlignVertical="top"
                      returnKeyType="done"
                      onSubmitEditing={Keyboard.dismiss}
                    />
                  </View>
                  
                  <View style={styles.modalActions}>
                    <TouchableOpacity 
                      style={styles.cancelButton}
                      onPress={() => setModalVisible(false)}
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={styles.saveButton}
                      onPress={handleSaveUpdate}
                    >
                      <Save size={16} color={colors.white} />
                      <Text style={styles.saveButtonText}>Mark as Completed</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

// Import for ScrollView in filter chips
import { ScrollView } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textLight,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  filtersContainer: {
    marginBottom: 16,
  },
  filtersTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textDark,
    marginBottom: 8,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
  },
  filterChip: {
    backgroundColor: colors.cardBackground,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeFilterChip: {
    backgroundColor: colors.primary + '20',
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: 14,
    color: colors.textDark,
  },
  activeFilterChipText: {
    color: colors.primary,
    fontWeight: '600',
  },
  statusFiltersContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  statusFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activeStatusFilterChip: {
    borderColor: colors.border,
  },
  statusFilterText: {
    fontSize: 14,
    color: colors.textDark,
    marginLeft: 4,
  },
  clearFiltersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  clearFiltersText: {
    fontSize: 14,
    color: colors.primary,
    marginLeft: 4,
  },
  checklistItem: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  checklistItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeContainer: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  description: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 12,
  },
  detailsRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: colors.textLight,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    color: colors.textDark,
  },
  notesContainer: {
    marginTop: 8,
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
  },
  notesLabel: {
    fontSize: 12,
    color: colors.textLight,
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    color: colors.textDark,
    fontStyle: 'italic',
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 10,
    marginTop: 16,
  },
  updateButtonText: {
    color: colors.white,
    fontWeight: '600',
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  retryButtonText: {
    color: colors.white,
    fontWeight: '500',
  },
  filterButton: {
    padding: 8,
  },
  modalContainer: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
  },
  modalCloseButton: {
    padding: 4,
  },
  modalContent: {
    padding: 16,
  },
  modalItemTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 4,
  },
  modalItemType: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textDark,
    marginBottom: 8,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dateText: {
    fontSize: 16,
    color: colors.textDark,
    marginLeft: 8,
  },
  notesInput: {
    backgroundColor: colors.background,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
    color: colors.textDark,
    minHeight: 100,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: colors.textDark,
  },
  saveButton: {
    flex: 2,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 8,
  },
  saveButtonText: {
    fontSize: 16,
    color: colors.white,
    fontWeight: '600',
    marginLeft: 8,
  },
});
