import React, { useState, useEffect } from 'react';
import {
    View,
    StyleSheet,
    Text,
    TouchableOpacity,
    ScrollView,
    Modal,
    ActivityIndicator,
    Platform,
    SafeAreaView
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { API, COLORS, THEME } from '../../../constants/constants';
import { Responsive } from '../../../components/responsive';
import Icon from 'react-native-vector-icons/Ionicons';

interface Filters {
    makes: string[];
    models: string[];
    years: string[];
}

const FilterModal: React.FC<{
    visible: boolean;
    onClose: () => void;
    selectedFilters: Filters;
    setSelectedFilters: React.Dispatch<React.SetStateAction<Filters>>;
    resetRouteParams: () => void;
}> = ({ visible, onClose, selectedFilters, setSelectedFilters, resetRouteParams }) => {
    const route = useRoute();
    const {
        selectedMake = null,
        selectedModel = null,
        selectedYear = null
    } = (route.params || {}) as {
        selectedMake?: string;
        selectedModel?: string;
        selectedYear?: string;
    };


    const [filterOptions, setFilterOptions] = useState<{
        makes: string[];
        models: { [key: string]: string[] };
        years: { [key: string]: { [key: string]: string[] } };
    }>({
        makes: [],
        models: {},
        years: {},
    });
    const [loading, setLoading] = useState<boolean>(true);
    const [activeSection, setActiveSection] = useState<'makes' | 'models' | 'years'>('makes');

    // Fetch filter options from API and initialize with navigation params
    useEffect(() => {
        const fetchFilterOptions = async () => {
            try {
                const response = await fetch(`${API.BASE_URL2}${API.ENDPOINTS.PRODUCTS}?all=true`);
                const json = await response.json();
                if (json.success) {
                    const products = json.data;

                    const makes = [...new Set(products.map((item: any) => item.vehicle_make))].sort() as string[];
                    const models: { [key: string]: string[] } = {};
                    const years: { [key: string]: { [key: string]: string[] } } = {};

                    makes.forEach((make: string) => {
                        const makeModels = [
                            ...new Set(
                                products
                                    .filter((item: any) => item.vehicle_make === make)
                                    .map((item: any) => item.vehicle_model)
                            ),
                        ].sort() as string[];
                        models[make] = makeModels;

                        years[make] = {};
                        makeModels.forEach((model: string) => {
                            const modelYears = ([
                                ...new Set(
                                    products
                                        .filter(
                                            (item: any) =>
                                                item.vehicle_make === make && item.vehicle_model === model
                                        )
                                        .flatMap((item: any) =>
                                            item.vehicle_year ? item.vehicle_year.split(',') : []
                                        )
                                ),
                            ] as string[]).sort((a: string, b: string) => parseInt(b) - parseInt(a));
                            years[make][model] = modelYears;
                        });
                    });

                    setFilterOptions({ makes, models, years });

                    // Initialize filters with navigation params if not already set
                    if (
                        visible &&
                        (selectedMake || selectedModel || selectedYear) &&
                        selectedFilters.makes.length === 0 &&
                        selectedFilters.models.length === 0 &&
                        selectedFilters.years.length === 0
                    ) {
                        setSelectedFilters({
                            makes: selectedMake ? [selectedMake] : [],
                            models: selectedModel ? [selectedModel] : [],
                            years: selectedYear ? [selectedYear] : [],
                        });
                    }
                } else {
                    console.error('API error:', json.message);
                }
            } catch (error) {
                console.error('Fetch error:', error);
            } finally {
                setLoading(false);
            }
        };

        if (visible) {
            fetchFilterOptions();
        }
    }, [visible, selectedMake, selectedModel, selectedYear, setSelectedFilters]);

    const toggleFilter = (type: keyof Filters, value: string) => {
        setSelectedFilters((prev) => {
            const current = prev[type];
            if (current.includes(value)) {
                return { ...prev, [type]: current.filter((item) => item !== value) };
            }
            return { ...prev, [type]: [...current, value] };
        });
    };

    const clearFilters = () => {
        setSelectedFilters({
            makes: [],
            models: [],
            years: [],
        });
        resetRouteParams();
    };

    const handleShowResults = () => {
        onClose();
    };

    // Count total selected filters
    const selectedFilterCount =
        selectedFilters.makes.length +
        selectedFilters.models.length +
        selectedFilters.years.length;

    const renderFilterOption = (type: keyof Filters, value: string) => (
        <TouchableOpacity
            key={`${type}-${value}`}
            style={[
                styles.filterOption,
                selectedFilters[type].includes(value) && styles.selectedFilterOption,
            ]}
            onPress={() => toggleFilter(type, value)}
            activeOpacity={0.7}
        >
            <Text
                style={[
                    styles.filterOptionText,
                    selectedFilters[type].includes(value) && styles.selectedFilterText,
                ]}
                numberOfLines={1}
            >
                {value}
            </Text>
            {selectedFilters[type].includes(value) && (
                <View style={styles.checkmarkContainer}>
                    <Icon name="checkmark" size={12} color={THEME.WHITE} />
                </View>
            )}
        </TouchableOpacity>
    );

    const availableModels = selectedFilters.makes.length > 0
        ? selectedFilters.makes
            .flatMap((make) => filterOptions.models[make] || [])
            .filter((model, index, self) => self.indexOf(model) === index)
            .sort()
        : [];

    const availableYears =
        selectedFilters.makes.length > 0 && selectedFilters.models.length > 0
            ? selectedFilters.makes
                .flatMap((make) =>
                    selectedFilters.models
                        .flatMap((model) => filterOptions.years[make]?.[model] || [])
                        .filter((year, index, self) => self.indexOf(year) === index)
                )
                .sort((a, b) => parseInt(b) - parseInt(a))
            : selectedFilters.makes.length > 0
                ? selectedFilters.makes
                    .flatMap((make) =>
                        Object.values(filterOptions.years[make] || {})
                            .flat()
                            .filter((year, index, self) => self.indexOf(year) === index)
                    )
                    .sort((a, b) => parseInt(b) - parseInt(a))
                : [];

    const renderSelectedFilterSummary = () => {
        if (selectedFilterCount === 0) return null;

        return (
            <View style={styles.selectedFilterSummary}>
                <Text style={styles.selectedFilterCount}>
                    {selectedFilterCount} filter{selectedFilterCount !== 1 ? 's' : ''} selected
                </Text>
                <TouchableOpacity
                    onPress={clearFilters}
                    style={styles.clearAllBtn}
                >
                    <Text style={styles.clearButton}>Clear All</Text>
                </TouchableOpacity>
            </View>
        );
    };

    const renderTabSelector = () => (
        <View style={styles.tabSelector}>
            <TouchableOpacity
                style={[styles.tab, activeSection === 'makes' && styles.activeTab]}
                onPress={() => setActiveSection('makes')}
            >
                <Text style={[styles.tabText, activeSection === 'makes' && styles.activeTabText]}>
                    Make{selectedFilters.makes.length > 0 ? ` (${selectedFilters.makes.length})` : ''}
                </Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={[
                    styles.tab,
                    activeSection === 'models' && styles.activeTab,
                    selectedFilters.makes.length === 0 && styles.disabledTab
                ]}
                onPress={() => selectedFilters.makes.length > 0 && setActiveSection('models')}
                disabled={selectedFilters.makes.length === 0}
            >
                <Text
                    style={[
                        styles.tabText,
                        activeSection === 'models' && styles.activeTabText,
                        selectedFilters.makes.length === 0 && styles.disabledTabText
                    ]}
                >
                    Model{selectedFilters.models.length > 0 ? ` (${selectedFilters.models.length})` : ''}
                </Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={[
                    styles.tab,
                    activeSection === 'years' && styles.activeTab,
                    (selectedFilters.makes.length === 0) && styles.disabledTab
                ]}
                onPress={() => selectedFilters.makes.length > 0 && setActiveSection('years')}
                disabled={selectedFilters.makes.length === 0}
            >
                <Text
                    style={[
                        styles.tabText,
                        activeSection === 'years' && styles.activeTabText,
                        (selectedFilters.makes.length === 0) && styles.disabledTabText
                    ]}
                >
                    Year{selectedFilters.years.length > 0 ? ` (${selectedFilters.years.length})` : ''}
                </Text>
            </TouchableOpacity>
        </View>
    );

    const renderActiveSection = () => {
        switch (activeSection) {
            case 'makes':
                return (
                    <>
                        <View style={styles.filterOptionsContainer}>
                            {filterOptions.makes.length > 0 ? (
                                filterOptions.makes.map((make) => renderFilterOption('makes', make))
                            ) : (
                                <Text style={styles.noOptionsText}>No makes available</Text>
                            )}
                        </View>
                    </>
                );
            case 'models':
                return (
                    <>
                        <View style={styles.filterOptionsContainer}>
                            {availableModels.length > 0 ? (
                                availableModels.map((model) => renderFilterOption('models', model))
                            ) : (
                                <Text style={styles.noOptionsText}>
                                    {selectedFilters.makes.length > 0
                                        ? 'No models available for selected makes'
                                        : 'Please select a make first'}
                                </Text>
                            )}
                        </View>
                    </>
                );
            case 'years':
                return (
                    <>
                        <View style={styles.filterOptionsContainer}>
                            {availableYears.length > 0 ? (
                                availableYears.map((year) => renderFilterOption('years', year))
                            ) : (
                                <Text style={styles.noOptionsText}>
                                    {selectedFilters.makes.length > 0
                                        ? 'No years available for selected makes/models'
                                        : 'Please select a make first'}
                                </Text>
                            )}
                        </View>
                    </>
                );
            default:
                return null;
        }
    };

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
            <SafeAreaView style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                    <TouchableOpacity onPress={onClose} style={styles.closeIconContainer}>
                        <Icon name="close" size={24} color={COLORS.TEXT.PRIMARY} />
                    </TouchableOpacity>
                    <Text style={styles.modalTitle}>Filter Products</Text>
                    <TouchableOpacity onPress={clearFilters} style={styles.headerAction}>
                        <Text style={styles.clearButton}>Reset</Text>
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={COLORS.PRIMARY.MAIN} />
                        <Text style={styles.loadingText}>Loading filters...</Text>
                    </View>
                ) : (
                    <>
                        {renderSelectedFilterSummary()}
                        {renderTabSelector()}
                        <ScrollView style={styles.filterContent}>
                            {renderActiveSection()}
                        </ScrollView>
                    </>
                )}

                <View style={styles.applyButtonContainer}>
                    <TouchableOpacity
                        style={styles.applyButton}
                        onPress={handleShowResults}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.applyButtonText}>
                            Apply Filters {selectedFilterCount > 0 ? `(${selectedFilterCount})` : ''}
                        </Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        backgroundColor: COLORS.BACKGROUND.WHITE,
        
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.INPUT.BORDER,
    },
    closeIconContainer: {
        padding: 5,
    },
    headerAction: {
        padding: 5,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.TEXT.PRIMARY,
        flex: 1,
        textAlign: 'center',
    },
    selectedFilterSummary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.INPUT.BORDER,
    },
    selectedFilterCount: {
        fontSize: 14,
        color: COLORS.TEXT.SECONDARY,
    },
    clearAllBtn: {
        padding: 5,
    },
    clearButton: {
        fontSize: 14,
        color: THEME.ERROR,
        fontWeight: '500',
    },
    tabSelector: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.INPUT.BORDER,
    },
    tab: {
        flex: 1,
        paddingVertical: 15,
        alignItems: 'center',
    },
    activeTab: {
        borderBottomWidth: 2,
        borderBottomColor: COLORS.PRIMARY.MAIN,
    },
    disabledTab: {
        opacity: 0.5,
    },
    tabText: {
        fontSize: 14,
        color: COLORS.TEXT.SECONDARY,
        fontWeight: '500',
    },
    activeTabText: {
        color: COLORS.PRIMARY.MAIN,
        fontWeight: 'bold',
    },
    disabledTabText: {
        color: COLORS.TEXT.SECONDARY,
    },
    filterContent: {
        flex: 1,
        padding: 20,
    },
    filterSectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.TEXT.PRIMARY,
        marginBottom: 15,
    },
    filterOptionsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 20,
    },
    filterOption: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.PRIMARY.LIGHT,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 25,
        marginRight: 10,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    selectedFilterOption: {
        backgroundColor: COLORS.PRIMARY.MAIN,
    },
    filterOptionText: {
        color: COLORS.TEXT.PRIMARY,
        fontSize: 14,
        maxWidth: 150,
    },
    selectedFilterText: {
        color: THEME.WHITE,
    },
    checkmarkContainer: {
        marginLeft: 5,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 10,
        width: 16,
        height: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 14,
        color: COLORS.TEXT.SECONDARY,
    },
    noOptionsText: {
        fontSize: 14,
        color: COLORS.TEXT.SECONDARY,
        padding: 10,
    },
    applyButtonContainer: {
        padding: 20,
        paddingBottom: Platform.OS === 'ios' ? 20 : 25,
        borderTopWidth: 1,
        borderTopColor: COLORS.INPUT.BORDER,
    },
    applyButton: {
        backgroundColor: COLORS.PRIMARY.MAIN,
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    applyButtonText: {
        color: THEME.WHITE,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default FilterModal;