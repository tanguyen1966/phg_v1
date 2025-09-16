import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Professional, ProfessionType } from '../types';

interface SearchState {
  searchTerm: string;
  professionFilter: ProfessionType | '';
  locationValue: string;
  searchResults: Professional[];
  selectedProfessional: Professional | null;
  recentSearches: string[];
  isLoading: boolean;
  
  // Actions
  setProfessionFilter: (profession: ProfessionType | '') => void;
  setLocationValue: (value: string) => void;
  setSearchTerm: (term: string) => void;
  setSearchResults: (results: Professional[]) => void;
  setIsLoading: (isLoading: boolean) => void;
  performSearch: () => void;
  selectProfessional: (professional: Professional) => void;
  clearSearch: () => void;
  addRecentSearch: (term: string) => void;
}

export const useSearchStore = create<SearchState>()(
  persist(
    (set, get) => ({
      searchTerm: '',
      professionFilter: '',
      locationValue: '',
      searchResults: [],
      selectedProfessional: null,
      recentSearches: [],
      isLoading: false,
      
      setProfessionFilter: (profession) => set({ professionFilter: profession }),
      setLocationValue: (value) => set({ locationValue: value }),
      setSearchTerm: (term) => set({ searchTerm: term }),
      setSearchResults: (results) => set({ searchResults: results }),
      setIsLoading: (isLoading) => set({ isLoading }),
      
      performSearch: async () => {
        const { professionFilter, locationValue, searchTerm } = get();
        
        set({ isLoading: true });
        
        try {
          console.log("Performing search:", { professionFilter, locationValue, searchTerm });
              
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
            set({ searchResults: data });
          } else {
            console.error('Unexpected API response format:', data);
            set({ searchResults: [] });
          }
          
          // Add to recent searches if we have a profession filter
          if (get().professionFilter) {
            get().addRecentSearch(get().professionFilter);
          }
        } catch (error) {
          console.error('Error performing search:', error);
          set({ searchResults: [] });
        } finally {
          set({ isLoading: false });
        }
      },
      
      selectProfessional: (professional) => set({ selectedProfessional: professional }),
      
      clearSearch: () => set({ 
        searchResults: [],
        professionFilter: '',
        locationValue: ''
      }),
      
      addRecentSearch: (term) => set(state => ({
        recentSearches: [
          term,
          ...state.recentSearches.filter(t => t !== term)
        ].slice(0, 5) // Keep only 5 most recent searches
      }))
    }),
    {
      name: 'fitness-search-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        recentSearches: state.recentSearches,
        selectedProfessional: state.selectedProfessional,
      }),
    }
  )
);
