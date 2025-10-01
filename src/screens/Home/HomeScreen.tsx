import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    View,
    StyleSheet,
    Text,
    FlatList,
    Dimensions,
    TouchableOpacity,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    Image,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Header from '../../components/Header';
import { SafeAreaWrapper } from '../../components/wrapper';
import { API, COLORS, FONTS, SCREENS } from '../../constants/constants';
import ProductCard from './components/ProductCard';
import SearchBar from './components/SearchBar';
import FilterModal from './components/FilterModal';
import { Responsive } from '../../components/responsive';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { setProducts } from '../../redux/handler/handlerAction';
import PartsVerification from '../PartsVerification/components/PartsVerification';
import SkeletonProductCard from './skeleton/SkeletonProductCard';

interface Product {
    id: number;
    name: string;
    title: string | null;
    vehicle_make: string;
    vehicle_model: string;
    vehicle_year: string;
    price: string;
    image: string | null;
    programming_type?: string;
    description?: string;
    programming_notes?: string | null;
}

interface Filters {
    makes: string[];
    models: string[];
    years: string[];
}

const screenWidth = Dimensions.get('window').width;
const spacing = Responsive.getWidth(4);
const cardWidth = (screenWidth - spacing * 3) / 2;

const HomeScreen: React.FC = () => {
    const route = useRoute<any>();
    const navigation = useNavigation<any>();
    const userLocation = useAppSelector((state) => state.appState.userLocation);
    const routeParamsRef = useRef({
        selectedMake: route.params?.selectedMake,
        selectedModel: route.params?.selectedModel,
        selectedYear: route.params?.selectedYear,
    });

    const [searchQuery, setSearchQuery] = useState<string>('');
    const [products, setProduct] = useState<Product[]>([]);
    const [filteredData, setFilteredData] = useState<Product[]>([]);
    const [isFilterModalVisible, setIsFilterModalVisible] = useState<boolean>(false);
    const [selectedFilters, setSelectedFilters] = useState<Filters>({
        makes: [],
        models: [],
        years: [],
    });
    const [loading, setLoading] = useState<boolean>(true);
    const allProducts = useAppSelector((state) => state.handlerState.products);
    const dispatch = useAppDispatch();
    const [fetchingMore, setFetchingMore] = useState<boolean>(false);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [isSearching, setIsSearching] = useState<boolean>(false);
    const [isVerificationModalVisible, setIsVerificationModalVisible] = useState<boolean>(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    // Check for empty userLocation
    useEffect(() => {
        if (!userLocation || !userLocation.address || 
            !userLocation.address.street || !userLocation.address.city || 
            !userLocation.address.state || !userLocation.address.zip) {
            // navigation.navigate(SCREENS.ADDRESS_MANAGEMENT);
        }
    }, [userLocation, navigation]);

    // Handle showVerificationModal param from navigation
    useEffect(() => {
        if (route.params?.showVerificationModal) {
            setIsVerificationModalVisible(true);
            // Optionally reset the param to avoid re-triggering
            navigation.setParams({ showVerificationModal: undefined });
        }
    }, [route.params, navigation]);

    const fetchProducts = async (filters?: { make?: string; model?: string; year?: string }, searchQuery?: string) => {
        try {
            let url = `${API.BASE_URL2}${API.ENDPOINTS.PRODUCTS}`;
            const params = new URLSearchParams();

            if (filters) {
                if (filters.make) params.append('make', filters.make);
                if (filters.model) params.append('model', filters.model);
                if (filters.year) params.append('year', filters.year);
            }

            if (searchQuery) {
                params.append('search', searchQuery);
                setIsSearching(true);
            } else {
                setIsSearching(false);
            }

            if (params.toString()) {
                url += `?${params.toString()}`;
            }

            const response = await fetch(url);
            const json = await response.json();

            const products = json?.data?.data || [];
            console.log("products", products);
            
            const currentPage = json?.data?.current_page || 0;
            const totalPages = json?.data?.last_page || 0;

            if (json.success) {
                dispatch(setProducts({
                    currentPage,
                    totalPages,
                    items: products,
                }));
                setProduct(json?.data?.data || []);
            } else {
                console.error('Invalid API response structure:', json);
                setProduct([]);
            }
        } catch (error) {
            console.error('Fetch error:', error);
            setProduct([]);
        } finally {
            setLoading(false);
        }
    };

    const loadMore = useCallback(
        async (filters?: { make?: string; model?: string; year?: string }, searchQuery?: string) => {
            if (allProducts.currentPage < allProducts.totalPages && !isSearching) {
                setFetchingMore(true);

                try {
                    let url = `${API.BASE_URL2}${API.ENDPOINTS.PRODUCTS}?page=${allProducts.currentPage + 1}`;

                    const params = new URLSearchParams();
                    if (filters) {
                        if (filters.make) params.append('make', filters.make);
                        if (filters.model) params.append('model', filters.model);
                        if (filters.year) params.append('year', filters.year);
                    }

                    if (searchQuery) {
                        params.append('search', searchQuery);
                    }

                    if (params.toString()) {
                        url += `&${params.toString()}`;
                    }

                    const response = await fetch(url);
                    const json = await response.json();

                    if (json.success) {
                        const newFetchedProducts = json?.data?.data || [];
                        const updatedProducts = [...products, ...newFetchedProducts];

                        dispatch(setProducts({
                            currentPage: json?.data?.current_page || 0,
                            totalPages: json?.data?.last_page || 0,
                            items: updatedProducts,
                        }));

                        setProduct(updatedProducts);
                    } else {
                        console.error('Invalid API response structure:', json);
                    }
                } catch (error) {
                    console.error('Fetch error:', error);
                } finally {
                    setFetchingMore(false);
                }
            }
        },
        [allProducts, products, dispatch, isSearching]
    );

    const initialFilters = {
        make: routeParamsRef.current.selectedMake,
        model: routeParamsRef.current.selectedModel,
        year: routeParamsRef.current.selectedYear,
    };

    useEffect(() => {
        setLoading(true);
        fetchProducts(initialFilters);
    }, []);

    useEffect(() => {
    console.log("Selected Make in home screen:", routeParamsRef.current.selectedMake || selectedFilters.makes);
    console.log("Selected Model in home screen:", routeParamsRef.current.selectedModel || selectedFilters.models);
    console.log("Selected Year in home screen:", routeParamsRef.current.selectedYear || selectedFilters.years);
}, [selectedFilters]);

    const modalFilters = {
        make: selectedFilters.makes[0],
        model: selectedFilters.models[0],
        year: selectedFilters.years[0],
    };

    useEffect(() => {
        if (!loading) {
            setLoading(true);
            fetchProducts(modalFilters);
        }
    }, [selectedFilters]);

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            if (searchQuery.trim() !== '') {
                setLoading(true);
                fetchProducts(initialFilters, searchQuery);
            } else {
                setIsSearching(false);
                fetchProducts(initialFilters);
            }
        }, 500);

        return () => clearTimeout(debounceTimer);
    }, [searchQuery]);

    useEffect(() => {
        if (products.length === 0) {
            setFilteredData([]);
            return;
        }

        let filtered = [...products];

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(
                (item) =>
                    item.name.toLowerCase().includes(query) ||
                    item.vehicle_make.toLowerCase().includes(query) ||
                    item.vehicle_model.toLowerCase().includes(query) ||
                    (item.title && item.title.toLowerCase().includes(query))
            );
        }

        if (routeParamsRef.current.selectedMake) {
            filtered = filtered.filter((item) => item.vehicle_make === routeParamsRef.current.selectedMake);
        } else if (selectedFilters.makes.length > 0) {
            filtered = filtered.filter((item) => selectedFilters.makes.includes(item.vehicle_make));
        }

        if (routeParamsRef.current.selectedModel) {
            filtered = filtered.filter((item) => item.vehicle_model === routeParamsRef.current.selectedModel);
        } else if (selectedFilters.models.length > 0) {
            filtered = filtered.filter((item) => selectedFilters.models.includes(item.vehicle_model));
        }

        if (routeParamsRef.current.selectedYear) {
            filtered = filtered.filter((item) => {
                const yearsArray = item.vehicle_year.split(',').map((y) => y.trim());
                return yearsArray.includes(routeParamsRef.current.selectedYear);
            });
        } else if (selectedFilters.years.length > 0) {
            filtered = filtered.filter((item) => {
                const yearsArray = item.vehicle_year.split(',').map((y) => y.trim());
                return selectedFilters.years.some((year) => yearsArray.includes(year));
            });
        }

        setFilteredData(filtered);
    }, [products, searchQuery, selectedFilters]);

    const renderSkeletonCards = () => {
        // Render 3 skeleton cards to simulate loading
        return Array(3)
            .fill(0)
            .map((_, index) => (
                <SkeletonProductCard key={`skeleton-${index}`} />
            ));
    };

    const renderProduct = ({ item }: { item: Product }) => (
        <ProductCard
            product={item}
            style={{ width: cardWidth }}
            onVerifyPress={() => {
                setSelectedProduct(item);
                setIsVerificationModalVisible(true);
            }}
            filterData={{
                selectedMake: routeParamsRef.current.selectedMake || selectedFilters.makes[0],
                selectedModel: routeParamsRef.current.selectedModel || selectedFilters.models[0],
                selectedYear: routeParamsRef.current.selectedYear || selectedFilters.years[0],
            }}
        />
    );

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchProducts(initialFilters);
        setRefreshing(false);
    }, [initialFilters]);

    const hasActiveFilters = () => {
        return (
            routeParamsRef.current.selectedMake ||
            routeParamsRef.current.selectedModel ||
            routeParamsRef.current.selectedYear ||
            selectedFilters.makes.length > 0 ||
            selectedFilters.models.length > 0 ||
            selectedFilters.years.length > 0
        );
    };

    const getUniqueVehicleData = () => {
        const makes = [...new Set(products.map((product) => product.vehicle_make))];
        const models = [...new Set(products.map((product) => product.vehicle_model))];

        const yearSets = new Set<string>();
        products.forEach((product) => {
            const yearsArray = product.vehicle_year.split(',').map((y) => y.trim());
            yearsArray.forEach((year) => yearSets.add(year));
        });
        const years = Array.from(yearSets);

        return { makes, models, years };
    };

    const renderFilterBadges = () => {
        if (!hasActiveFilters()) return null;

        const activeFilters = {
            makes: routeParamsRef.current.selectedMake
                ? [routeParamsRef.current.selectedMake]
                : selectedFilters.makes,
            models: routeParamsRef.current.selectedModel
                ? [routeParamsRef.current.selectedModel]
                : selectedFilters.models,
            years: routeParamsRef.current.selectedYear
                ? [routeParamsRef.current.selectedYear]
                : selectedFilters.years,
        };

        return (
            <View style={styles.filterBadgesOuterContainer}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterBadgesScrollContainer}
                >
                    {activeFilters.makes.map((make) => (
                        <View key={`make-${make}`} style={styles.filterBadge}>
                            <Text style={styles.filterBadgeText}>{make}</Text>
                        </View>
                    ))}

                    {activeFilters.models.map((model) => (
                        <View key={`model-${model}`} style={styles.filterBadge}>
                            <Text style={styles.filterBadgeText}>{model}</Text>
                        </View>
                    ))}

                    {activeFilters.years.map((year) => (
                        <View key={`year-${year}`} style={styles.filterBadge}>
                            <Text style={styles.filterBadgeText}>{year}</Text>
                        </View>
                    ))}
                </ScrollView>

                <TouchableOpacity
                    style={styles.clearAllButton}
                    onPress={() => {
                        routeParamsRef.current = {
                            selectedMake: undefined,
                            selectedModel: undefined,
                            selectedYear: undefined,
                        };
                        setSelectedFilters({
                            makes: [],
                            models: [],
                            years: [],
                        });
                    }}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <View style={styles.clearButtonInner}>
                        <Icon name="close-circle-outline" size={22} color={COLORS.PRIMARY.MAIN} />
                    </View>
                </TouchableOpacity>
            </View>
        );
    };

    const handleSearch = useCallback(async (query: string) => {
        setLoading(true);
        setSearchQuery(query);
        
        try {
            let url = `${API.BASE_URL2}${API.ENDPOINTS.PRODUCTS}`;
            const params = new URLSearchParams();

            if (query) {
                params.append('search', query);
                setIsSearching(true);
            } else {
                setIsSearching(false);
            }

            if (routeParamsRef.current.selectedMake) params.append('make', routeParamsRef.current.selectedMake);
            if (routeParamsRef.current.selectedModel) params.append('model', routeParamsRef.current.selectedModel);
            if (routeParamsRef.current.selectedYear) params.append('year', routeParamsRef.current.selectedYear);

            if (params.toString()) {
                url += `?${params.toString()}`;
            }

            const response = await fetch(url);
            const json = await response.json();

            if (json.success) {
                const products = json?.data?.data || [];
                dispatch(setProducts({
                    currentPage: json?.data?.current_page || 0,
                    totalPages: json?.data?.last_page || 0,
                    items: products,
                }));
                setProduct(products);
                setFilteredData(products);
            }
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    }, [dispatch]);

    const resetRouteParams = () => {
        routeParamsRef.current = {
            selectedMake: undefined,
            selectedModel: undefined,
            selectedYear: undefined,
        };
    };

    const renderListHeader = () => (
        <View>
            {renderFilterBadges()}
            {!hasActiveFilters() && (
                <TouchableOpacity 
                    style={styles.findKeyCard}
                    onPress={() => navigation.navigate('MakeSelection')}
                    activeOpacity={0.7}
                >
                    <View style={styles.findKeyCardContent}>
                        <View style={styles.findKeyTextContainer}>
                            <Text style={styles.findKeyTitle}>Looking for your car key?</Text>
                            <Text style={styles.findKeySubtitle}>Find the perfect key or remote for your vehicle</Text>
                        </View>
                        <View style={styles.findKeyIconContainer}>
                            <Icon name="key-outline" size={32} color={COLORS.PRIMARY.MAIN} />
                            <Icon name="chevron-forward" size={24} color={COLORS.PRIMARY.MAIN} style={styles.arrowIcon} />
                        </View>
                    </View>
                </TouchableOpacity>
            )}
        </View>
    );

    return (
        <View style={styles.container}>
            <Header
                showBackIcon={true}
                showAppName={true}
                showUserIcon={true}
                appName="Speedy Auto Keys"
            />
            <View style={styles.contentContainer}>
                <SearchBar
                    value={searchQuery}
                    onChangeText={(text) => {
                        setSearchQuery(text);
                        if (!text) {
                            handleSearch('');
                        }
                    }}
                    onSubmitEditing={() => handleSearch(searchQuery)}
                />
                <SafeAreaWrapper containerStyle={styles.listContainer}>
                    {loading ? (
                        <View style={styles.skeletonContainer}>
                            {renderSkeletonCards()}
                        </View>
                    ) : (
                        <FlatList
                            ListHeaderComponent={renderListHeader}
                            data={filteredData}
                            renderItem={renderProduct}
                            keyExtractor={(item: Product) => item.id.toString()}
                            numColumns={1}
                            contentContainerStyle={styles.productList}
                            ListEmptyComponent={
                                <Text style={styles.emptyText}>
                                    {products.length === 0 ? 'No products available' : 'No products match your filters'}
                                </Text>
                            }
                            refreshControl={
                                <RefreshControl
                                    refreshing={refreshing}
                                    onRefresh={handleRefresh}
                                    colors={[COLORS.PRIMARY.DARK]}
                                />
                            }
                            onEndReached={() => {
                                if (!isSearching) {
                                    const filtersToUse = modalFilters || initialFilters || null;
                                    if (filtersToUse) {
                                        loadMore(filtersToUse, searchQuery);
                                    }
                                }
                            }}
                            onEndReachedThreshold={0.01}
                            ListFooterComponent={fetchingMore ? <ActivityIndicator size="large" color={COLORS.PRIMARY.DARK} /> : null}
                        />
                    )}
                    <FilterModal
                        visible={isFilterModalVisible}
                        onClose={() => setIsFilterModalVisible(false)}
                        selectedFilters={selectedFilters}
                        setSelectedFilters={setSelectedFilters}
                        resetRouteParams={resetRouteParams}
                    />
                    <PartsVerification
                        visible={isVerificationModalVisible}
                        onClose={() => setIsVerificationModalVisible(false)}
                        productImages={selectedProduct?.image ? [selectedProduct.image] : []}
                        makes={getUniqueVehicleData().makes}
                        models={getUniqueVehicleData().models}
                        years={getUniqueVehicleData().years}
                    />
                </SafeAreaWrapper>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.BACKGROUND.WHITE,
    },
    contentContainer: {
        flex: 1,
    },
    listContainer: {
        flex: 1,
        marginTop: Responsive.getHeight(0.4),
    },
    filterBadgesOuterContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Responsive.getWidth(1.2),
        paddingVertical: Responsive.getHeight(0.4),
        backgroundColor: COLORS.BACKGROUND.WHITE,
    },
    findKeyCard: {
        backgroundColor: COLORS.BACKGROUND.WHITE,
        marginHorizontal: Responsive.getWidth(1.2),
        borderRadius: Responsive.moderateScale(15),
        borderWidth: Responsive.getWidth(0.1),
        borderColor: COLORS.PRIMARY.MAIN,
        overflow: 'hidden',
    },
    findKeyCardContent: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Responsive.getWidth(1.6),
        paddingVertical: Responsive.getHeight(1.6),
        justifyContent: 'space-between',
    },
    findKeyTextContainer: {
        flex: 1,
        marginRight: Responsive.getWidth(1.2),
    },
    findKeyTitle: {
        fontSize: Responsive.getFontSize(16),
        fontFamily: FONTS.BOLD2,
        color: COLORS.TEXT.PRIMARY,
        marginBottom: Responsive.getHeight(0.4),
    },
    findKeySubtitle: {
        fontSize: Responsive.getFontSize(12),
        fontFamily: FONTS.REGULAR2,
        color: COLORS.TEXT.SECONDARY,
    },
    findKeyIconContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    arrowIcon: {
        marginLeft: Responsive.getWidth(0.4),
    },
    filterBadgesScrollContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flexGrow: 1,
    },
    filterBadge: {
        backgroundColor: COLORS.PRIMARY.MAIN + '15', // 15% opacity
        paddingHorizontal: Responsive.getWidth(0.8),
        paddingVertical: Responsive.getHeight(0.4),
        borderRadius: Responsive.moderateScale(4),
        marginRight: Responsive.getWidth(0.6),
    },
    filterBadgeText: {
        color: COLORS.PRIMARY.MAIN,
        fontSize: Responsive.getFontSize(11),
        fontFamily: FONTS.REGULAR2,
    },
    clearAllButton: {
        marginLeft: Responsive.getWidth(0.4),
        paddingHorizontal: Responsive.getWidth(0.8),
        paddingVertical: Responsive.getHeight(0.8),
        // justifyContent: 'center',
        // alignItems: 'center',
    },
    clearButtonInner: {
        width: Responsive.getWidth(7.2),
        height: Responsive.getHeight(3.2),
        alignItems: 'center',
        justifyContent: 'center',
    },
    skeletonContainer: {
        // padding: 16,
        paddingHorizontal: Responsive.getWidth(1.6),
        paddingVertical: Responsive.getHeight(1.6),
    },
    productList: {
        paddingHorizontal: Responsive.getWidth(1.2),
    },
    emptyText: {
        color: COLORS.TEXT.SECONDARY,
        fontSize: Responsive.getFontSize(14),
        fontFamily: FONTS.BOLD2,
        textAlign: 'center',
        marginTop: Responsive.getHeight(1.6),
    },
});

export default HomeScreen;