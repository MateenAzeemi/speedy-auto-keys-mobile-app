import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    StyleSheet,
    Text,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { API, COLORS, FONTS, SCREENS } from '../../../constants/constants';
import Header from '../../../components/Header';
import { Responsive } from '../../../components/responsive';
import { useAppDispatch, useAppSelector } from '../../../redux/hooks';
import { setAllProductYears } from '../../../redux/handler/handlerAction';
import { SafeAreaWrapper } from '../../../components/wrapper';
import SkeletonSelection from '../Skeleton/SkeletonSelection';

const YearSelectionScreen: React.FC = () => {
    const navigation = useNavigation<any>();
    const route = useRoute();
    const { selectedMake, selectedModel } = route.params as {
        selectedMake: string;
        selectedModel: string;
    };

    const [loading, setLoading] = useState<boolean>(true);
    const allProductYears = useAppSelector((state) => state.handlerState.allProductYears);
    const dispatch = useAppDispatch();
    const [years, setYears] = useState<string[]>(allProductYears.items);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [fetchingMore, setFetchingMore] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchYears();
        setRefreshing(false);
    }, [selectedMake, selectedModel]);

    useEffect(() => {
        fetchYears();
    }, [selectedMake, selectedModel]);


    const fetchYears = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API.BASE_URL2}${API.ENDPOINTS.YEARS}?make=${selectedMake}&model=${selectedModel}`);
            const json = await response.json();
            const years = json?.data.years || [];
            const currentPage = json?.data?.current_page || 0;
            const totalPages = json?.data?.last_page || 0;

            if (json.success) {

                setYears(years);
                setCurrentPage(currentPage);
                setTotalPages(totalPages);

                dispatch(setAllProductYears({
                    currentPage,
                    totalPages,
                    items: years,
                }));
            } else {
                console.error('Error fetching models:', json.message);
            }
        } catch (error) {
            console.error('Fetch error:', error);
        }
        setLoading(false);
    };


    const loadMore = async () => {
        if (fetchingMore || currentPage >= totalPages) return;
    
        setFetchingMore(true);
        try {
            const nextPage = currentPage + 1;
            const response = await fetch(`${API.BASE_URL2}${API.ENDPOINTS.YEARS}?make=${selectedMake}&model=${selectedModel}&page=${nextPage}`);
            const json = await response.json();
    
            if (json.success) {
                const newFetchedYears = json?.data?.years || [];
                const updatedYears = [...years, ...newFetchedYears];
                const newPage = json?.data?.current_page || nextPage;
                const lastPage = json?.data?.last_page || totalPages;
    
                setYears(updatedYears);
                setCurrentPage(newPage);
                setTotalPages(lastPage);
    
                dispatch(setAllProductYears({
                    currentPage: newPage,
                    totalPages: lastPage,
                    items: updatedYears,
                }));
            } else {
                console.error('API error:', json.message);
            }
        } catch (error) {
            console.error('Fetch error:', error);
        } finally {
            setFetchingMore(false);
        }
    };    

    const handleYearSelect = (year: string) => {
        navigation.navigate(SCREENS.BOTTOMTAB, {
            screen: SCREENS.HOME,
            params: {
                screen: SCREENS.HOME,
                params: {
                    selectedMake,
                    selectedModel,
                    selectedYear: year,
                },
            },
        });
    };

    const renderYearButton = ({ item }: { item: string }) => (
        <TouchableOpacity
            style={styles.button}
            onPress={() => handleYearSelect(item)}
        >
            <Text style={styles.buttonText}>{item}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <Header
                showBackIcon={true}
                showAppName={true}
                showUserIcon={true}
                appName="Speedy Auto Keys"
            />
            {/* <SafeAreaWrapper containerStyle={{ flex: 1 }}> */}
                <Text style={styles.title}>Select your vehicle's year</Text>
                <Text style={styles.subtitle}>
                    Make: {selectedMake} | Model: {selectedModel}
                </Text>
                {loading && !refreshing ? (
                    <SkeletonSelection />
                ) : (
                    <FlatList
                        data={years}
                        renderItem={renderYearButton}
                        keyExtractor={(item) => item}
                        numColumns={1}
                        contentContainerStyle={[styles.list, { paddingBottom: Responsive.getHeight(10) }]}
                        ListEmptyComponent={
                            <Text style={styles.emptyText}>No years available</Text>
                        }
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[COLORS.PRIMARY.DARK]} />
                        }
                        onEndReached={loadMore}
                        onEndReachedThreshold={0.01} // ← add this!
                        ListFooterComponent={fetchingMore ? <ActivityIndicator size="large" color={COLORS.PRIMARY.DARK} /> : null}
                    />
                )}
            {/* </SafeAreaWrapper> */}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.BACKGROUND.WHITE,
    },
    title: {
        // fontSize: 21,
        fontSize: Responsive.getFontSize(18),
        fontFamily: FONTS.BOLD2,
        color: COLORS.TEXT.PRIMARY,
        textAlign: 'center',
        marginTop: Responsive.getHeight(2),
        marginBottom: Responsive.getHeight(1),
    },
    subtitle: {
        // fontSize: 18,
        fontSize: Responsive.getFontSize(16),
        fontFamily: FONTS.REGULAR2,
        color: COLORS.TEXT.SECONDARY,
        textAlign: 'center',
        marginBottom: Responsive.getHeight(2),
    },
    list: {
        paddingHorizontal: Responsive.getWidth(4),
        paddingBottom: Responsive.getHeight(3),
    },
    button: {
        backgroundColor: COLORS.PRIMARY.MAIN,
        paddingVertical: Responsive.getHeight(2),
        borderRadius: Responsive.moderateScale(15),
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Responsive.getHeight(1.5),
    },
    buttonText: {
        color: COLORS.BACKGROUND.WHITE,
        // fontSize: 15,
        fontSize: Responsive.getFontSize(13),
        fontFamily: FONTS.REGULAR2,
    },
    emptyText: {
        textAlign: 'center',
        color: COLORS.TEXT.SECONDARY,
        // fontSize: 16,
        fontSize: Responsive.getFontSize(14),
        marginTop: Responsive.getHeight(3),
    },
});

export default YearSelectionScreen;
