import React, { useState } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Text, Platform } from 'react-native';
import { ChevronDown, Search, MapPin } from 'lucide-react-native';
import { useSearchStore } from '../store/search-store';
import { colors } from '../constants/colors';
import { ProfessionType, LocationType } from '../types';

const professionOptions: (ProfessionType | '')[] = [
  '',
  'Personal Trainer',
  'Nutritionist',
  'Yoga Instructor'
];

export default function SearchBar() {
  const [showProfessionDropdown, setShowProfessionDropdown] = useState(false);
  const [showLocationTypeDropdown, setShowLocationTypeDropdown] = useState(false);
  
  const {
    professionFilter,
    locationType,
    locationValue,
    setProfessionFilter,
    setLocationType,
    setLocationValue,
    performSearch
  } = useSearchStore();

  const handleSearch = () => {
    performSearch();
  };

  const toggleProfessionDropdown = () => {
    setShowProfessionDropdown(!showProfessionDropdown);
    if (showLocationTypeDropdown) setShowLocationTypeDropdown(false);
  };

  const toggleLocationTypeDropdown = () => {
    setShowLocationTypeDropdown(!showLocationTypeDropdown);
    if (showProfessionDropdown) setShowProfessionDropdown(false);
  };

  const selectProfession = (profession: ProfessionType | '') => {
    setProfessionFilter(profession);
    setShowProfessionDropdown(false);
  };

  const selectLocationType = (type: LocationType) => {
    setLocationType(type);
    setShowLocationTypeDropdown(false);
  };

  return (
    <View style={styles.container}>
      {/* Profession Dropdown */}
      <View style={styles.dropdownContainer}>
        <TouchableOpacity 
          style={styles.dropdownButton} 
          onPress={toggleProfessionDropdown}
        >
          <Text style={styles.dropdownButtonText}>
            {professionFilter || 'All Professionals'}
          </Text>
          <ChevronDown size={18} color={colors.text} />
        </TouchableOpacity>
        
        {showProfessionDropdown && (
          <View style={styles.dropdown}>
            {professionOptions.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={styles.dropdownItem}
                onPress={() => selectProfession(option)}
              >
                <Text style={styles.dropdownItemText}>
                  {option || 'All Professionals'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Location Type Toggle */}
      <View style={styles.locationContainer}>
        <TouchableOpacity 
          style={styles.locationTypeButton}
          onPress={toggleLocationTypeDropdown}
        >
          <MapPin size={18} color={colors.primary} />
          <Text style={styles.locationTypeText}>
            {locationType === 'cityState' ? 'City, State' : 'Zipcode'}
          </Text>
          <ChevronDown size={16} color={colors.text} />
        </TouchableOpacity>

        {showLocationTypeDropdown && (
          <View style={styles.locationTypeDropdown}>
            <TouchableOpacity
              style={styles.dropdownItem}
              onPress={() => selectLocationType('cityState')}
            >
              <Text style={styles.dropdownItemText}>City, State</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.dropdownItem}
              onPress={() => selectLocationType('zipcode')}
            >
              <Text style={styles.dropdownItemText}>Zipcode</Text>
            </TouchableOpacity>
          </View>
        )}

        <TextInput
          style={styles.locationInput}
          placeholder={locationType === 'cityState' ? "Enter city, state" : "Enter zipcode"}
          value={locationValue}
          onChangeText={setLocationValue}
        />
      </View>

      {/* Search Button */}
      <TouchableOpacity 
        style={styles.searchButton}
        onPress={handleSearch}
      >
        <Search size={20} color={colors.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  dropdownContainer: {
    position: 'relative',
    marginBottom: 12,
    zIndex: 2,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    padding: 12,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderRadius: 8,
    marginTop: 4,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 3,
    ...Platform.select({
      web: {
        position: 'absolute',
      }
    })
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.grayLight,
  },
  dropdownItemText: {
    fontSize: 16,
    color: colors.text,
  },
  locationContainer: {
    marginBottom: 12,
    position: 'relative',
    zIndex: 1,
  },
  locationTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationTypeText: {
    fontSize: 14,
    color: colors.text,
    marginHorizontal: 8,
  },
  locationTypeDropdown: {
    position: 'absolute',
    top: 24,
    left: 0,
    backgroundColor: colors.white,
    borderRadius: 8,
    width: 150,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 2,
    ...Platform.select({
      web: {
        position: 'absolute',
      }
    })
  },
  locationInput: {
    backgroundColor: colors.grayLight,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  searchButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
