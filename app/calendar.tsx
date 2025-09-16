import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Modal,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Alert,
  ActivityIndicator,
  Pressable
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { 
  ArrowLeft, 
  Plus, 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  User, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Check,
  RefreshCw,
  Trash2
} from 'lucide-react-native';
import { colors } from '../constants/colors';
import { useCalendarStore } from '../store/calendar-store';
import { CalendarEvent, EventType } from '../types/calendar';
import EventTypeIcon from '../components/EventTypeIcon';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';

// Days of the week
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Months
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function CalendarScreen() {
  const navigation = useNavigation();
  const { 
    events, 
    selectedDate, 
    selectedEvent,
    isLoading,
    error,
    fetchEvents,
    addEvent, 
    updateEvent, 
    deleteEvent, 
    selectDate, 
    selectEvent,
    getEventsForDate
  } = useCalendarStore();
  
  // Calendar state
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarDays, setCalendarDays] = useState<Array<{ date: Date | null, isCurrentMonth: boolean }>>([]);
  
  // Modal state
  const [showEventModal, setShowEventModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Form state
  const [eventTitle, setEventTitle] = useState('');
  const [eventType, setEventType] = useState<EventType>('fitness');
  const [eventDate, setEventDate] = useState('');
  const [eventStartTime, setEventStartTime] = useState('');
  const [eventDuration, setEventDuration] = useState('60');
  const [eventAddress, setEventAddress] = useState('');
  const [eventCity, setEventCity] = useState('');
  const [eventState, setEventState] = useState('');
  const [eventCountry, setEventCountry] = useState('');
  const [eventTarget, setEventTarget] = useState('');
  const [eventNotes, setEventNotes] = useState('');
  
  // Time picker state
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [timePickerDate, setTimePickerDate] = useState(new Date());
  
  // Date picker state
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerDate, setDatePickerDate] = useState(new Date());
  const stateOptions = [
    'Arizona',
    'California',
    'Florida',
    'Illinois',
    'New York',
    'New Jersey',
    'Texas'
  ];
  const [formError, setFormError] = useState('');
  
  // Fetch events on mount
  useEffect(() => {
    fetchEvents();
  }, []);
  
  // Generate calendar days for the current month
  useEffect(() => {
    generateCalendarDays();
  }, [currentDate]);
  
  // Set today as the selected date initially
  useEffect(() => {
    if (!selectedDate) {
      const today = new Date();
      selectDate(formatDate(today));
    }
  }, []);
  
  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // First day of the month
    const firstDay = new Date(year, month, 1);
    const firstDayOfWeek = firstDay.getDay();
    
    // Last day of the month
    const lastDay = new Date(year, month + 1, 0);
    const lastDate = lastDay.getDate();
    
    // Previous month's last days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    
    const days: Array<{ date: Date | null, isCurrentMonth: boolean }> = [];
    
    // Add previous month's days
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDay - i);
      days.push({ date, isCurrentMonth: false });
    }
    
    // Add current month's days
    for (let i = 1; i <= lastDate; i++) {
      const date = new Date(year, month, i);
      days.push({ date, isCurrentMonth: true });
    }
    
    // Add next month's days to complete the grid (6 rows x 7 columns = 42 cells)
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(year, month + 1, i);
      days.push({ date, isCurrentMonth: false });
    }
    
    setCalendarDays(days);
  };
  
  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };
  
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };
  
  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  
  const handleDayPress = (day: { date: Date | null, isCurrentMonth: boolean }) => {
    if (day.date) {
      selectDate(formatDate(day.date));
      
      // If it's not the current month, navigate to that month
      if (!day.isCurrentMonth) {
        setCurrentDate(new Date(day.date.getFullYear(), day.date.getMonth(), 1));
      }
    }
  };
  
  const handleAddEvent = () => {
    setIsEditMode(false);
    resetForm();
    
    // Pre-fill with selected date
    if (selectedDate) {
      setEventDate(selectedDate);
      
      // Set date picker date
      const [year, month, day] = selectedDate.split('-').map(Number);
      setDatePickerDate(new Date(year, month - 1, day));
    } else {
      // Default to today
      const today = new Date();
      setDatePickerDate(today);
      setEventDate(formatDate(today));
    }
    
    // Set default time to current hour, rounded to nearest 30 minutes
    const now = new Date();
    now.setMinutes(Math.ceil(now.getMinutes() / 30) * 30);
    now.setSeconds(0);
    now.setMilliseconds(0);
    setTimePickerDate(now);
    setEventStartTime(formatTimeForDisplay(now));
    
    setShowEventModal(true);
  };
  
  const handleEditEvent = (event: CalendarEvent) => {
    setIsEditMode(true);
    selectEvent(event);
    
    // Fill form with event data
    setEventTitle(event.title);
    setEventType(event.type);
    setEventDate(event.date);
    setEventStartTime(event.startTime);
    setEventDuration(event.duration.toString());
    setEventAddress(event.address || '');
    setEventCity(event.city || '');
    setEventState(event.state || '');
    setEventCountry(event.country || '');
    setEventTarget(event.targetIndividual || '');
    setEventNotes(event.notes || '');
    
    // Set date picker date
    if (event.date) {
      const [year, month, day] = event.date.split('-').map(Number);
      setDatePickerDate(new Date(year, month - 1, day));
    }
    
    // Set time picker date
    if (event.startTime) {
      const [hours, minutes] = event.startTime.split(':').map(Number);
      const timeDate = new Date();
      timeDate.setHours(hours);
      timeDate.setMinutes(minutes);
      timeDate.setSeconds(0);
      timeDate.setMilliseconds(0);
      setTimePickerDate(timeDate);
    }
    
    setShowEventModal(true);
  };
  
  const handleDeleteEvent = () => {
    if (selectedEvent) {
      Alert.alert(
        'Delete Event',
        'Are you sure you want to delete this event?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Delete',
            onPress: async () => {
              try {
                setIsSaving(true);
                await deleteEvent(selectedEvent.id);
                setShowEventModal(false);
              } catch (error) {
                Alert.alert('Error', 'Failed to delete event. Please try again.');
              } finally {
                setIsSaving(false);
              }
            },
            style: 'destructive',
          },
        ]
      );
    }
  };
  
  const resetForm = () => {
    setEventTitle('');
    setEventType('fitness');
    setEventDate(selectedDate || '');
    setEventStartTime('');
    setEventDuration('60');
    setEventAddress('');
    setEventCity('');
    setEventState('');
    setEventCountry('');
    setEventTarget('');
    setEventNotes('');
  };
  
  const validateForm = (): boolean => {
    if (!eventTitle.trim()) {
      setFormError('Please enter an event title');
      return false;
    }
    if (!eventDate) {
      setFormError('Please select a date');
      return false;
    }
    if (!eventStartTime) {
      setFormError('Please select a start time');
      return false;
    }
    if (!eventDuration || isNaN(Number(eventDuration)) || Number(eventDuration) <= 0) {
      setFormError('Please enter a valid duration');
      return false;
    }
    setFormError('');
    return true;
  };
  
  const handleSaveEvent = async () => {
    if (!validateForm()) return;
    setIsSaving(true);
    setFormError('');
    try {
      await addEvent({
        title: eventTitle,
        type: eventType,
        date: eventDate,
        startTime: eventStartTime,
        duration: parseInt(eventDuration),
        address: eventAddress,
        city: eventCity,
        state: eventState,
        country: eventCountry,
        targetIndividual: eventTarget,
        notes: eventNotes,
      });
      setShowEventModal(false);
      resetForm();
      Alert.alert('Success', 'Event added successfully');
    } catch (error) {
      console.error('Add event error:', error);
      setFormError(error?.message || 'Failed to add event. Please try again.');
      Alert.alert('Error', error?.message || 'Failed to add event. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleRefresh = () => {
    fetchEvents();
  };
  
  // Format time for display (HH:MM)
  const formatTimeForDisplay = (date: Date): string => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };
  
  // Format time for display in 12-hour format
  const formatTimeFor12Hour = (timeStr: string): string => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours % 12 || 12;
    return `${displayHour}:${minutes.toString().padStart(2, '0')} ${period}`;
  };
  
  // Handle time picker change
  const handleTimeChange = (event: any, selectedDate?: Date) => {
    setShowTimePicker(false);
    
    if (selectedDate) {
      setTimePickerDate(selectedDate);
      setEventStartTime(formatTimeForDisplay(selectedDate));
    }
  };
  
  // Handle date picker change
  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    
    if (selectedDate) {
      setDatePickerDate(selectedDate);
      setEventDate(formatDate(selectedDate));
    }
  };
  
  // Show time picker
  const showTimePickerModal = () => {
    setShowTimePicker(true);
  };
  
  // Show date picker
  const showDatePickerModal = () => {
    setShowDatePicker(true);
  };
  
  const renderDayCell = (day: { date: Date | null, isCurrentMonth: boolean }, index: number) => {
    if (!day.date) return <View key={index} style={styles.dayCell} />;
    
    const dateStr = formatDate(day.date);
    const isSelected = dateStr === selectedDate;
    const isToday = dateStr === formatDate(new Date());
    
    // Check if there are events for this day
    const dayEvents = events.filter(event => event.date === dateStr);
    const hasEvents = dayEvents.length > 0;
    
    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.dayCell,
          !day.isCurrentMonth && styles.dayCellOtherMonth,
          isSelected && styles.dayCellSelected,
        ]}
        onPress={() => handleDayPress(day)}
      >
        <View style={[
          styles.dayNumber,
          isToday && styles.todayNumber,
          isSelected && styles.selectedDayNumber
        ]}>
          <Text style={[
            styles.dayNumberText,
            !day.isCurrentMonth && styles.dayNumberTextOtherMonth,
            isToday && styles.todayNumberText,
            isSelected && styles.selectedDayNumberText
          ]}>
            {day.date.getDate()}
          </Text>
        </View>
        
        {hasEvents && (
          <View style={styles.eventIndicatorContainer}>
            {dayEvents.slice(0, 3).map((event, i) => (
              <View 
                key={i} 
                style={[styles.eventIndicator, { backgroundColor: event.color }]} 
              />
            ))}
            {dayEvents.length > 3 && (
              <Text style={styles.moreEventsText}>+{dayEvents.length - 3}</Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };
  
  const renderEventItem = (event: CalendarEvent) => {
    // Format time for display
    const formatTime = (timeStr: string) => {
      const [hours, minutes] = timeStr.split(':');
      const hour = parseInt(hours, 10);
      const period = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${period}`;
    };
    
    // Calculate end time
    const calculateEndTime = (startTime: string, durationMinutes: number) => {
      const [hours, minutes] = startTime.split(':').map(Number);
      const startDate = new Date();
      startDate.setHours(hours, minutes, 0);
      
      const endDate = new Date(startDate.getTime() + durationMinutes * 60000);
      const endHours = endDate.getHours();
      const endMinutes = endDate.getMinutes();
      
      return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
    };
    
    const endTime = calculateEndTime(event.startTime, event.duration);
    
    return (
      <TouchableOpacity
        key={event.id}
        style={[styles.eventItem, { borderLeftColor: event.color }]}
        onPress={() => handleEditEvent(event)}
      >
        <View style={styles.eventHeader}>
          <View style={styles.eventTypeContainer}>
            <EventTypeIcon type={event.type} size={16} color={event.color} />
            <Text style={[styles.eventType, { color: event.color }]}>
              {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
            </Text>
          </View>
          <Text style={styles.eventTime}>
            {formatTime(event.startTime)} - {formatTime(endTime)}
          </Text>
        </View>
        
        <Text style={styles.eventTitle}>{event.title}</Text>
        
        {(event.address || event.city || event.state) && (
          <View style={styles.eventDetailRow}>
            <MapPin size={14} color={colors.textLight} />
            <Text style={styles.eventDetailText}>
              {[event.address, event.city, event.state].filter(Boolean).join(', ')}
            </Text>
          </View>
        )}
        
        {event.targetIndividual && (
          <View style={styles.eventDetailRow}>
            <User size={14} color={colors.textLight} />
            <Text style={styles.eventDetailText}>{event.targetIndividual}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['right', 'left', 'top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Calendar</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.refreshButton} onPress={handleRefresh}>
            <RefreshCw size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleAddEvent}>
            <Plus size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.calendarContainer}>
        {/* Month Navigation */}
        <View style={styles.monthNavigation}>
          <TouchableOpacity onPress={handlePrevMonth}>
            <ChevronLeft size={24} color={colors.text} />
          </TouchableOpacity>
          
          <Text style={styles.monthYearText}>
            {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
          </Text>
          
          <TouchableOpacity onPress={handleNextMonth}>
            <ChevronRight size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        
        {/* Days of Week */}
        <View style={styles.daysOfWeek}>
          {DAYS.map((day, index) => (
            <Text key={index} style={styles.dayOfWeekText}>{day}</Text>
          ))}
        </View>
        
        {/* Calendar Grid */}
        <View style={styles.calendarGrid}>
          {calendarDays.map((day, index) => renderDayCell(day, index))}
        </View>
      </View>
      
      {/* Events List */}
      <View style={styles.eventsContainer}>
        <View style={styles.eventsHeader}>
          <CalendarIcon size={18} color={colors.primary} />
          <Text style={styles.eventsHeaderText}>
            Events for {selectedDate ? new Date(selectedDate).toLocaleDateString('en-US', { 
              month: 'long', 
              day: 'numeric',
              year: 'numeric'
            }) : 'Today'}
          </Text>
        </View>
        
        <ScrollView style={styles.eventsList}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>Loading events...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>Error: {error}</Text>
              <TouchableOpacity 
                style={styles.retryButton} 
                onPress={handleRefresh}
              >
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : getEventsForDate(selectedDate || formatDate(new Date())).length === 0 ? (
            <View style={styles.emptyStateContainer}>
              <Text style={styles.emptyStateText}>No events for this day</Text>
              <TouchableOpacity 
                style={styles.addEventButton} 
                onPress={handleAddEvent}
              >
                <Plus size={16} color="#fff" />
                <Text style={styles.addEventButtonText}>Add Event</Text>
              </TouchableOpacity>
            </View>
          ) : (
            getEventsForDate(selectedDate || formatDate(new Date())).map(event => 
              renderEventItem(event)
            )
          )}
        </ScrollView>
      </View>
      
      {/* Event Modal */}
      <Modal
        visible={showEventModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEventModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {isEditMode ? 'Edit Event' : 'New Event'}
              </Text>
              <TouchableOpacity 
                onPress={() => setShowEventModal(false)}
                style={styles.closeButton}
              >
                <X size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalScrollView}>
              {/* Event Title */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Title</Text>
                <TextInput
                  style={styles.formInput}
                  value={eventTitle}
                  onChangeText={setEventTitle}
                  placeholder="Enter event title"
                  placeholderTextColor={colors.textLight}
                />
              </View>
              
              {/* Event Type */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Type</Text>
                <View style={styles.eventTypeSelector}>
                  {(['fitness', 'doctor', 'meeting', 'personal'] as EventType[]).map(type => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.eventTypeOption,
                        eventType === type && styles.eventTypeOptionSelected
                      ]}
                      onPress={() => setEventType(type)}
                    >
                      <EventTypeIcon 
                        type={type} 
                        size={20} 
                        color={eventType === type ? '#fff' : colors.text} 
                      />
                      <Text style={[
                        styles.eventTypeText,
                        eventType === type && styles.eventTypeTextSelected
                      ]}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              
              {/* Event Date */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Date</Text>
                <Pressable
                  style={styles.dateTimePickerButton}
                  onPress={showDatePickerModal}
                >
                  <Text style={styles.dateTimePickerText}>
                    {eventDate ? new Date(eventDate).toLocaleDateString() : 'Select date'}
                  </Text>
                  <CalendarIcon size={20} color={colors.primary} />
                </Pressable>
                
                {showDatePicker && (
                  <DateTimePicker
                    value={datePickerDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleDateChange}
                  />
                )}
              </View>
              
              {/* Event Time and Duration */}
              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.formLabel}>Start Time</Text>
                  <Pressable
                    style={styles.dateTimePickerButton}
                    onPress={showTimePickerModal}
                  >
                    <Text style={styles.dateTimePickerText}>
                      {eventStartTime ? formatTimeFor12Hour(eventStartTime) : 'Select time'}
                    </Text>
                    <Clock size={20} color={colors.primary} />
                  </Pressable>
                  
                  {showTimePicker && (
                    <DateTimePicker
                      value={timePickerDate}
                      mode="time"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={handleTimeChange}
                      minuteInterval={5}
                    />
                  )}
                </View>
                <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.formLabel}>Duration (min)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={eventDuration}
                    onChangeText={setEventDuration}
                    placeholder="60"
                    placeholderTextColor={colors.textLight}
                    keyboardType="number-pad"
                  />
                </View>
              </View>
              
              {/* Location */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Address</Text>
                <TextInput
                  style={styles.formInput}
                  value={eventAddress}
                  onChangeText={setEventAddress}
                  placeholder="Enter address"
                  placeholderTextColor={colors.textLight}
                />
              </View>
              
              {/* City, State */}
              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.formLabel}>City</Text>
                  <TextInput
                    style={styles.formInput}
                    value={eventCity}
                    onChangeText={setEventCity}
                    placeholder="City"
                    placeholderTextColor={colors.textLight}
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.formLabel}>State</Text>
                  <TextInput
                    style={styles.formInput}
                    value={eventState}
                    onChangeText={setEventState}
                    placeholder="State"
                    placeholderTextColor={colors.textLight}
                  />
                </View>
              </View>
              
              {/* Country */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Country</Text>
                <TextInput
                  style={styles.formInput}
                  value={eventCountry}
                  onChangeText={setEventCountry}
                  placeholder="Country"
                  placeholderTextColor={colors.textLight}
                />
              </View>
              
              {/* Target Individual */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Participant</Text>
                <TextInput
                  style={styles.formInput}
                  value={eventTarget}
                  onChangeText={setEventTarget}
                  placeholder="Enter participant name"
                  placeholderTextColor={colors.textLight}
                />
              </View>
              
              {/* Notes */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Notes</Text>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  value={eventNotes}
                  onChangeText={setEventNotes}
                  placeholder="Enter notes"
                  placeholderTextColor={colors.textLight}
                  multiline={true}
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
            </ScrollView>
            
            <View style={styles.modalFooter}>
              {isEditMode && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={handleDeleteEvent}
                  disabled={isSaving}
                >
                  <Trash2 size={20} color="#fff" />
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveEvent}
                disabled={isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Check size={20} color="#fff" />
                    <Text style={styles.saveButtonText}>Save</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#734f96',
    padding: 12,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  refreshButton: {
    marginRight: 16,
  },
  calendarContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    margin: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  monthNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthYearText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  daysOfWeek: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayOfWeekText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: colors.textLight,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
  },
  dayCellOtherMonth: {
    opacity: 0.4,
  },
  dayCellSelected: {
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
  },
  dayNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  todayNumber: {
    backgroundColor: '#f0f0f0',
  },
  selectedDayNumber: {
    backgroundColor: colors.primary,
  },
  dayNumberText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  dayNumberTextOtherMonth: {
    color: colors.textLight,
  },
  todayNumberText: {
    fontWeight: '700',
  },
  selectedDayNumberText: {
    color: '#fff',
    fontWeight: '700',
  },
  eventIndicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  eventIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 1,
  },
  moreEventsText: {
    fontSize: 10,
    color: colors.textLight,
    marginLeft: 2,
  },
  eventsContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  eventsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  eventsHeaderText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 8,
  },
  eventsList: {
    flex: 1,
  },
  eventItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventType: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  eventTime: {
    fontSize: 12,
    color: colors.textLight,
    fontWeight: '500',
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  eventDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  eventDetailText: {
    fontSize: 12,
    color: colors.textLight,
    marginLeft: 6,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textLight,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
    marginBottom: 12,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: colors.textLight,
    marginBottom: 16,
    textAlign: 'center',
  },
  addEventButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addEventButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  closeButton: {
    padding: 4,
  },
  modalScrollView: {
    padding: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  formRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  textArea: {
    minHeight: 100,
  },
  eventTypeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  eventTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 10,
    marginHorizontal: 4,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  eventTypeOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  eventTypeText: {
    fontSize: 14,
    color: colors.text,
    marginLeft: 6,
  },
  eventTypeTextSelected: {
    color: '#fff',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.error,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 12,
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  dateTimePickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  dateTimePickerText: {
    fontSize: 16,
    color: colors.text,
  },
});
