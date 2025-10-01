import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Platform,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { API, COLORS, FONTS, SCREENS, THEME } from '../../../constants/constants';
import Header from '../../../components/Header';
import { Responsive } from '../../../components/responsive';
import Feather from 'react-native-vector-icons/Feather';
import { useAppDispatch, useAppSelector } from '../../../redux/hooks';
import { setAllProductMakes } from '../../../redux/handler/handlerAction';

type MakeItem = {
  vehicle_make: string;
  uniqueId: string;
};

const MakeSelectionScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const allProductMakes = useAppSelector((state) => state.handlerState.allProductMakes);
  const user = useAppSelector((state) => state.appState.user);
  const dispatch = useAppDispatch();

  const [makes, setMakes] = useState<MakeItem[]>([]);
  const [filteredMakes, setFilteredMakes] = useState<MakeItem[]>([]);
  const [isFccSearch, setIsFccSearch] = useState<boolean>(false);
  const [isPartialFccSearch, setIsPartialFccSearch] = useState<boolean>(false);
  const flatListRef = useRef<FlatList>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleSkip = () => {
    navigation.navigate(SCREENS.BOTTOMTAB, { screen: SCREENS.HOME });
  };

  const fetchMakes = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API.BASE_URL2}${API.ENDPOINTS.MAKES}`);
      const json = await response.json();

      console.log("🔍 Raw makes from backend:", json?.data?.data);

      if (json.success) {
        const fetchedMakes = (json?.data?.data || [])
          .filter((item: any) => item?.vehicle_make && typeof item.vehicle_make === 'string')
          .map((item: any, index: number) => ({
            vehicle_make: item.vehicle_make,
            uniqueId: `${item.vehicle_make}-${index}`
          }));

        const currentPage = json?.data?.current_page || 1;
        const totalPages = json?.data?.last_page || 1;

        setMakes(fetchedMakes);
        setFilteredMakes(fetchedMakes);
        dispatch(setAllProductMakes({
          currentPage,
          totalPages,
          items: fetchedMakes,
        }));

        // Always reset scroll to top after fetching first page
        flatListRef.current?.scrollToOffset({ animated: false, offset: 0 });
      } else {
        console.error('Error fetching makes:', json.message);
      }
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      fetchMakes();
    }, [fetchMakes])
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMakes();
    setRefreshing(false);
  }, [fetchMakes]);

  const handleMakeSelect = (make: string) => {
    navigation.navigate(SCREENS.MODELSELECTIONSCREEN, { selectedMake: make });
  };

  const loadMore = async () => {
    // Don't load more if we're in FCC search mode or partial FCC search mode
    if (isFccSearch || isPartialFccSearch) return;
    
    if (allProductMakes.currentPage < allProductMakes.totalPages && !loading) {
      setLoading(true);
      try {
        const response = await fetch(
          `${API.BASE_URL2}${API.ENDPOINTS.MAKES}?page=${allProductMakes.currentPage + 1}&per_page=10`
        );
        const json = await response.json();
        console.log("📄 Page", allProductMakes.currentPage + 1, "raw data:", json?.data?.data);

        if (json.success) {
          const newFetchedMakes = (json?.data?.data || [])
            .filter((item: any) => item?.vehicle_make && typeof item.vehicle_make === 'string')
            .map((item: any, index: number) => ({
              vehicle_make: item.vehicle_make,
              uniqueId: `${item.vehicle_make}-${makes.length + index}`
            }));

          // Merge and sort alphabetically to be safe
          const updatedMakes = [...makes, ...newFetchedMakes]
            .sort((a, b) => a.vehicle_make.localeCompare(b.vehicle_make));

          const currentPage = json?.data?.current_page || 0;
          const totalPages = json?.data?.last_page || 0;

          setMakes(updatedMakes);
          if (search.trim() === '') {
            setFilteredMakes(updatedMakes);
          } else {
            setFilteredMakes(
              updatedMakes.filter((make) =>
                make.vehicle_make.toLowerCase().includes(search.toLowerCase())
              )
            );
          }
          dispatch(setAllProductMakes({
            currentPage,
            totalPages,
            items: updatedMakes,
          }));
        } else {
          console.error('API error:', json.message);
        }
      } catch (error) {
        console.error('Fetch error:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const performSearch = async (searchText: string) => {
    console.log("🔍 Performing search for:", searchText);
    
    if (searchText.trim() === '') {
      // If search is empty, show all makes
      console.log("📝 Empty search, showing all makes");
      setIsFccSearch(false);
      setIsPartialFccSearch(false);
      setFilteredMakes(makes);
    } else {
      // Check if the search text looks like an FCC ID (alphanumeric with specific pattern)
      const fccIdPattern = /^[A-Z0-9]{8,12}$/i;
      const partialFccPattern = /^[A-Z0-9]{2,11}$/i; // Partial FCC ID pattern (2-11 characters)
      
      if (fccIdPattern.test(searchText.trim())) {
        // Complete FCC ID detected - make API call
        console.log("🔍 Complete FCC ID detected, making API call");
        setIsFccSearch(true);
        setIsPartialFccSearch(false);
        try {
          setLoading(true);
          const response = await fetch(`${API.BASE_URL2}${API.ENDPOINTS.MAKES}?fcc_id=${searchText.trim()}`);
          const json = await response.json();
          
          console.log("🔍 FCC ID search result:", json?.data?.data);
          
          if (json.success && json.data && json.data.data) {
            const searchedMakes = (json.data.data || [])
              .filter((item: any) => item?.vehicle_make && typeof item.vehicle_make === 'string')
              .map((item: any, index: number) => ({
                vehicle_make: item.vehicle_make,
                uniqueId: `fcc-${item.vehicle_make}-${index}-${Date.now()}`
              }));
            
            console.log("✅ Setting FCC search results:", searchedMakes);
            setFilteredMakes(searchedMakes);
          } else {
            console.error('FCC ID search error:', json.message);
            setFilteredMakes([]);
          }
        } catch (error) {
          console.error('FCC ID search fetch error:', error);
          setFilteredMakes([]);
        } finally {
          setLoading(false);
        }
      } else if (partialFccPattern.test(searchText.trim())) {
        // Partial FCC ID - show local suggestions that might match
        console.log("🔍 Partial FCC ID detected, showing local suggestions");
        setIsFccSearch(false);
        setIsPartialFccSearch(true);
        
        // For partial FCC ID, try to make an API call to get suggestions
        // This will help us get relevant makes for the partial FCC ID
        try {
          setLoading(true);
          const response = await fetch(`${API.BASE_URL2}${API.ENDPOINTS.MAKES}?fcc_id=${searchText.trim()}`);
          const json = await response.json();
          
          console.log("🔍 Partial FCC ID API result:", json?.data?.data);
          
          if (json.success && json.data && json.data.data && json.data.data.length > 0) {
            // If we get results from partial FCC ID, show them
            const searchedMakes = (json.data.data || [])
              .filter((item: any) => item?.vehicle_make && typeof item.vehicle_make === 'string')
              .map((item: any, index: number) => ({
                vehicle_make: item.vehicle_make,
                uniqueId: `partial-fcc-${item.vehicle_make}-${index}-${Date.now()}`
              }));
            
            console.log("✅ Partial FCC API results:", searchedMakes);
            setFilteredMakes(searchedMakes);
          } else {
            // If no API results, show all makes as fallback suggestions
            console.log("✅ No partial FCC results, showing all makes as fallback");
            setFilteredMakes(makes);
          }
        } catch (error) {
          console.error('Partial FCC ID search error:', error);
          // On error, show all makes as fallback
          setFilteredMakes(makes);
        } finally {
          setLoading(false);
        }
      } else {
        // Regular text search - filter local data by vehicle make name
        console.log("🔍 Regular text search, filtering local data");
        setIsFccSearch(false);
        setIsPartialFccSearch(false);
        const filtered = makes.filter((make) =>
          make.vehicle_make.toLowerCase().includes(searchText.toLowerCase())
        );
        console.log("✅ Local filter results:", filtered);
        setFilteredMakes(filtered);
      }
    }
  };

  const handleSearch = (text: string) => {
    setSearch(text);
    
    // Clear existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Set new timeout for debounced search
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(text);
    }, 500); // 500ms delay
  };

  const renderMakeButton = ({ item }: { item: { vehicle_make: string; uniqueId: string } }) => (
    <TouchableOpacity
      style={styles.button}
      onPress={() => handleMakeSelect(item.vehicle_make)}
    >
      <Text style={styles.buttonText}>{item.vehicle_make}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Header
        showBackIcon={false}
        showAppName={true}
        showUserIcon={true}
        appName="Speedy Auto Keys"
      />
      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder='Type FCC ID'
          placeholderTextColor={COLORS.INPUT.PLACEHOLDER}
          value={search}
          onChangeText={handleSearch}
        />
        <View style={styles.filterIcon}>
          <Feather name="search" size={24} color={COLORS.PRIMARY.MAIN} />
        </View>
      </View>
      <Text style={styles.title}>Let's find your key or remote!</Text>
      {isFccSearch && (
        <Text style={styles.fccSearchIndicator}>
          🔍 Searching by FCC ID...
        </Text>
      )}
      {isPartialFccSearch && (
        <Text style={styles.partialFccIndicator}>
          🔍 Searching for matches with partial FCC ID...
        </Text>
      )}
      <FlatList
        ref={flatListRef}
        data={filteredMakes}
        renderItem={renderMakeButton}
        keyExtractor={(item) => item.uniqueId}
        contentContainerStyle={[styles.list, { paddingBottom: Responsive.getHeight(10) }]}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {isFccSearch ? 'No vehicle found for this FCC ID' : 'No makes found'}
          </Text>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[COLORS.PRIMARY.DARK]} />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.01}
        ListFooterComponent={loading && !refreshing ? <ActivityIndicator size="large" color={COLORS.PRIMARY.DARK} /> : null}
      />
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Feather name="arrow-right" size={24} color={COLORS.BACKGROUND.WHITE} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.BACKGROUND.WHITE },
  title: {
    fontSize: Responsive.getFontSize(18),
    fontFamily: FONTS.BOLD2,
    color: COLORS.TEXT.PRIMARY,
    textAlign: 'center',
    marginVertical: Responsive.getHeight(3),
  },
  fccSearchIndicator: {
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.REGULAR2,
    color: COLORS.PRIMARY.MAIN,
    textAlign: 'center',
    marginVertical: Responsive.getHeight(1),
    fontStyle: 'italic',
  },
  partialFccIndicator: {
    fontSize: Responsive.getFontSize(12),
    fontFamily: FONTS.REGULAR2,
    color: COLORS.TEXT.SECONDARY,
    textAlign: 'center',
    marginVertical: Responsive.getHeight(0.5),
    fontStyle: 'italic',
  },
  searchBox: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignSelf: 'center',
    alignItems: 'center',
    backgroundColor: THEME.WHITE,
    borderWidth: 1,
    borderColor: COLORS.INPUT.BORDER,
    borderRadius: Responsive.moderateScale(30),
    paddingHorizontal: Responsive.getWidth(1.2),
    marginTop: Responsive.getHeight(2),
    width: Responsive.getWidth(95),
    height: Responsive.getHeight(6),
  },
  searchInput: {
    flex: 1,
    color: COLORS.INPUT.TEXT,
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.REGULAR2,
    marginHorizontal: Responsive.getWidth(3),
  },
  filterIcon: { padding: Responsive.moderateScale(0.5) },
  list: { paddingHorizontal: Responsive.getWidth(3) },
  button: {
    backgroundColor: COLORS.PRIMARY.MAIN,
    paddingVertical: Responsive.getHeight(1.8),
    borderRadius: Responsive.moderateScale(15),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Responsive.getHeight(1.5),
  },
  buttonText: {
    color: COLORS.BACKGROUND.WHITE,
    fontSize: Responsive.getFontSize(14),
    fontFamily: FONTS.REGULAR2,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.TEXT.SECONDARY,
    fontSize: Responsive.getFontSize(14),
    marginTop: Responsive.moderateScale(20),
  },
  skipButton: {
    position: 'absolute',
    bottom: Responsive.getHeight(10),
    right: Responsive.getWidth(5),
    width: Responsive.moderateScale(50),
    height: Responsive.moderateScale(50),
    borderRadius: Responsive.moderateScale(25),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
    zIndex: 1000,
    overflow: Platform.OS === 'android' ? 'hidden' : 'visible',
    ...(Platform.OS === 'android' && { borderWidth: 1, borderColor: 'rgba(0, 0, 0, 0.1)' }),
  },
});

export default MakeSelectionScreen;
