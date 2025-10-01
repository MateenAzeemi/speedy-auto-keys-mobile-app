import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    StyleSheet,
    Text,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    TextInput,
    RefreshControl,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { API, COLORS, FONTS, SCREENS, THEME } from '../../../constants/constants';
import Header from '../../../components/Header';
import { Responsive } from '../../../components/responsive';
import Feather from 'react-native-vector-icons/Feather';
import { useAppDispatch, useAppSelector } from '../../../redux/hooks';
import { setAllProductModels } from '../../../redux/handler/handlerAction';
import { SafeAreaWrapper } from '../../../components/wrapper';
import SkeletonSelection from '../Skeleton/SkeletonSelection';

const ModelSelectionScreen: React.FC = () => {
    const navigation = useNavigation<any>();
    const route = useRoute();
    const { selectedMake } = route.params as { selectedMake: string };
    const [search, setSearch] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(true);
    const allProductModels = useAppSelector((state) => state.handlerState.allProductModels);
    const dispatch = useAppDispatch();
    const [models, setModels] = useState<string[]>(allProductModels.items);
    const [filteredModels, setFilteredModels] = useState<string[]>(allProductModels.items);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [paginationLoading, setPaginationLoading] = useState<boolean>(false);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchModels();
        setRefreshing(false);
    }, [selectedMake]);

    useEffect(() => {
        fetchModels();
    }, [selectedMake]);

    const fetchModels = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API.BASE_URL2}${API.ENDPOINTS.MODELS}?make=${selectedMake}`);
            const json = await response.json();

            if (json.success) {
                const fetchedModels = json.data.data.map((item: any) => item.vehicle_model);
                setModels(fetchedModels);
                setFilteredModels(fetchedModels);

                setCurrentPage(json.data.current_page);
                setTotalPages(json.data.last_page);

                dispatch(setAllProductModels({
                    currentPage: json.data.current_page,
                    totalPages: json.data.last_page,
                    items: fetchedModels,
                }));
            }
            else {
                console.error('Error fetching models:', json.message);
            }
        } catch (error) {
            console.error('Fetch error:', error);
        } finally {
            setLoading(false);
        }
    };
    console.log("product models", { allProductModels });

    const loadMore = async () => {
        if (!paginationLoading && currentPage < totalPages) {
            setPaginationLoading(true);
            try {
                const nextPage = currentPage + 1;
                const response = await fetch(`${API.BASE_URL2}${API.ENDPOINTS.MODELS}?make=${selectedMake}&page=${nextPage}`);
                const json = await response.json();

                if (json.success) {
                    const newFetchedModels = json.data.data.map((item: any) => item.vehicle_model);
                    const updatedModels = [...models, ...newFetchedModels];

                    setModels(updatedModels);
                    setFilteredModels(updatedModels);

                    setCurrentPage(json.data.current_page);
                    setTotalPages(json.data.last_page);

                    dispatch(setAllProductModels({
                        currentPage: json.data.current_page,
                        totalPages: json.data.last_page,
                        items: updatedModels,
                    }));
                }
            } catch (error) {
                console.error('Pagination fetch error:', error);
            } finally {
                setPaginationLoading(false);
            }
        }
    };


    const handleModelSelect = (model: string) => {
        navigation.navigate(SCREENS.YEARSELECTIONSCREEN, {
            selectedMake,
            selectedModel: model,
        });
    };

    const handleSearch = (text: string) => {
        setSearch(text);
        if (text === '') {
            setFilteredModels(models);
        } else {
            const filtered = models.filter((model) =>
                model.toLowerCase().includes(text.toLowerCase())
            );
            setFilteredModels(filtered);
        }
    };

    const renderModelButton = ({ item }: { item: string }) => (
        <TouchableOpacity
            style={styles.button}
            onPress={() => handleModelSelect(item)}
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
                {loading && !refreshing ? (
                    <SkeletonSelection />
                ) : (
                    <>
                        {/* <View style={styles.searchBox}>
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search by name..."
                                placeholderTextColor={COLORS.INPUT.PLACEHOLDER}
                                value={search}
                                onChangeText={handleSearch}
                            />
                            <View style={styles.filterIcon}>
                                <Feather name="search" size={24} color={COLORS.PRIMARY.MAIN} />
                            </View>
                        </View> */}
                        <Text style={styles.title}>Select your vehicle's model</Text>
                        <Text style={styles.subtitle}>Make: {selectedMake}</Text>
                        <FlatList
                            data={filteredModels}
                            renderItem={renderModelButton}
                            keyExtractor={(item) => item}
                            contentContainerStyle={[styles.list, { paddingBottom: Responsive.getHeight(10) }]}
                            ListEmptyComponent={<Text style={styles.emptyText}>No models available</Text>}
                            refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[COLORS.PRIMARY.DARK]} />
                            }
                            onEndReached={loadMore}
                            onEndReachedThreshold={0.2}
                            ListFooterComponent={
                                paginationLoading ? (
                                    <ActivityIndicator size="large" color={COLORS.PRIMARY.DARK} />
                                ) : null
                            }
                        />
                    </>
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
    searchBox: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignSelf: 'center',
        alignItems: 'center',
        backgroundColor: THEME.WHITE,
        borderWidth: 1,
        borderColor: COLORS.INPUT.BORDER,
        // borderRadius: 30,
        borderRadius: Responsive.moderateScale(30),
        // paddingHorizontal: 12,
        paddingHorizontal: Responsive.getWidth(1.2),
        marginTop: Responsive.getHeight(2),
        width: Responsive.getWidth(95),
        height: Responsive.getHeight(6),
        includeFontPadding: false,
    },
    searchInput: {
        flex: 1,
        color: COLORS.INPUT.TEXT,
        // fontSize: 16,
        fontSize: Responsive.getFontSize(14),
        fontFamily: FONTS.REGULAR2,
        marginHorizontal: Responsive.getWidth(3),
        // borderRadius: 10,
        borderRadius: Responsive.moderateScale(10),
    },
    filterIcon: {
        // padding: 5,
        padding: Responsive.moderateScale(0.5),
    },
    list: {
        paddingHorizontal: Responsive.getWidth(4),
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
        fontSize: 16,
        marginTop: Responsive.getHeight(3),
    },
});

export default ModelSelectionScreen;
