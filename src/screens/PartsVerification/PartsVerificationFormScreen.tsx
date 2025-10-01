import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    StyleSheet,
    Platform,
    Keyboard,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { API, COLORS, FONTS, THEME } from '../../constants/constants';
import { Responsive } from '../../components/responsive';
import { SafeAreaWrapper } from '../../components/wrapper';
import Header from '../../components/Header';
import axios from 'axios';
import { useAppSelector } from '../../redux/hooks';

// Define route params interface
interface PartsVerificationFormScreenRouteParams {
    makes: string[];
    models: string[];
    years: string[];
}

// Define form data interface
interface VerificationFormData {
    name: string;
    make: string;
    model: string;
    year: string;
    vin: string;
}

const PartsVerificationFormScreen: React.FC = () => {
    const navigation = useNavigation<any>();
    const [keyboardHeight, setKeyboardHeight] = useState(0);
    const route = useRoute<any>(); // Access route to get params
    const token = useAppSelector((state) => state.appState.token);
    // Extract params from route
    const { makes = [], models = [], years = [] } = route.params || {};

    const [isLoading, setIsLoading] = useState<boolean>(false);

    // Form data state
    const [formData, setFormData] = useState<VerificationFormData>({
        name: '',
        make: makes.length > 0 ? makes[0] : '',
        model: models.length > 0 ? models[0] : '',
        year: years.length > 0 ? years[0] : '',
        vin: '',
    });

    // Debug log for iOS issue
    useEffect(() => {
        console.log('PartsVerificationFormScreen - Received params:', {
            makes,
            models,
            years,
            formData
        });
    }, [makes, models, years, formData]);

    // Update form field
    const updateFormField = (field: keyof VerificationFormData, value: string) => {
        setFormData((prevData) => ({
            ...prevData,
            [field]: value,
        }));
    };

    // Validation for VIN (17 characters)
    const isVinValid = () => {
        return formData.vin.length === 17;
    };

    // Check if all fields are filled
    const isFormValid = () => {
        return (
            formData.name.trim() !== '' &&
            formData.make.trim() !== '' &&
            formData.model.trim() !== '' &&
            formData.year.trim() !== '' &&
            isVinValid()
        );
    };

    // Handle verification form submission
    const handleFormSubmit = async () => {
        if (!isFormValid()) {
            Alert.alert(
                'Invalid Form',
                'Please fill all fields correctly. VIN must be exactly 17 characters.',
            );
            return;
        }

        setIsLoading(true);

        try {
            const response = await axios.post(`${API.BASE_URL2}${API.ENDPOINTS.PARTS_VERIFICATION}`, formData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            Alert.alert(
                'Verification Request Submitted',
                response.data.message,
            );

            // Reset form
            setFormData({
                name: '',
                make: makes[0] || '',
                model: models[0] || '',
                year: years[0] || '',
                vin: '',
            });

            navigation.goBack();
        } catch (error: any) {
            console.error('Submission error:', error);
            Alert.alert(
                'Error',
                error.response?.data?.message || 'Failed to submit verification request',
            );
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

        const showSubscription = Keyboard.addListener(showEvent, (event) => {
            setKeyboardHeight(event.endCoordinates.height);
        });

        const hideSubscription = Keyboard.addListener(hideEvent, () => {
            setKeyboardHeight(0);
        });

        return () => {
            showSubscription.remove();
            hideSubscription.remove();
        };
    }, []);

    return (
        <View style={[styles.container, , { paddingBottom: keyboardHeight }]}>
            <Header
                showBackIcon={true}
                showAppName={true}
                showUserIcon={true}
                appName="Speedy Auto Keys"
            />

            <ScrollView contentContainerStyle={styles.formContainer}>
                <View style={styles.formField}>
                    <Text style={styles.fieldLabel}>Name *</Text>
                    <TextInput
                        style={styles.textInput}
                        value={formData.name}
                        placeholderTextColor={COLORS.SKELETON_GRAY}
                        onChangeText={(text) => updateFormField('name', text)}
                        placeholder="Enter your full name"
                    />
                </View>

                <View style={styles.formField}>
                    <Text style={styles.fieldLabel}>Vehicle Make *</Text>
                    {/* {Platform.OS === 'ios' && formData.make && (
                        <Text style={styles.selectedValueText}>Selected: {formData.make}</Text>
                    )} */}
                    <View style={[styles.pickerContainer, Platform.OS === 'ios' && styles.iosPickerContainer]}>
                        {Platform.OS === 'ios' ? (
                            <TouchableOpacity
                                style={styles.iosCustomPicker}
                                onPress={() => {
                                    const options = makes.length > 0 ? makes : ['No makes available'];
                                    Alert.alert(
                                        'Select Vehicle Make',
                                        'Choose a vehicle make:',
                                        options.map((make: string) => ({
                                            text: make,
                                            onPress: () => updateFormField('make', make)
                                        }))
                                    );
                                }}
                            >
                                <Text style={styles.iosCustomPickerText}>
                                    {formData.make || 'Select Vehicle Make'}
                                </Text>
                                <Icon name="chevron-down" size={20} color="#666" />
                            </TouchableOpacity>
                        ) : (
                            <Picker
                                selectedValue={formData.make}
                                onValueChange={(value) => updateFormField('make', value)}
                                style={styles.picker}
                            >
                                {makes.length > 0 ? (
                                    makes.map((make: string, index: number) => (
                                        <Picker.Item
                                            key={`make-${index}`}
                                            label={make}
                                            value={make}
                                            color="#000"
                                        />
                                    ))
                                ) : (
                                    <Picker.Item label="No makes available" value="" color="#000" />
                                )}
                            </Picker>
                        )}
                    </View>
                </View>

                <View style={styles.formField}>
                    <Text style={styles.fieldLabel}>Vehicle Model *</Text>
                    {/* {Platform.OS === 'ios' && formData.model && (
                        <Text style={styles.selectedValueText}>Selected: {formData.model}</Text>
                    )} */}
                    <View style={[styles.pickerContainer, Platform.OS === 'ios' && styles.iosPickerContainer]}>
                        {Platform.OS === 'ios' ? (
                            <TouchableOpacity
                                style={styles.iosCustomPicker}
                                onPress={() => {
                                    const options = models.length > 0 ? models : ['No models available'];
                                    Alert.alert(
                                        'Select Vehicle Model',
                                        'Choose a vehicle model:',
                                        options.map((model: string) => ({
                                            text: model,
                                            onPress: () => updateFormField('model', model)
                                        }))
                                    );
                                }}
                            >
                                <Text style={styles.iosCustomPickerText}>
                                    {formData.model || 'Select Vehicle Model'}
                                </Text>
                                <Icon name="chevron-down" size={20} color="#666" />
                            </TouchableOpacity>
                        ) : (
                            <Picker
                                selectedValue={formData.model}
                                onValueChange={(value) => updateFormField('model', value)}
                                style={styles.picker}
                            >
                                {models.length > 0 ? (
                                    models.map((model: string, index: number) => (
                                        <Picker.Item
                                            key={`model-${index}`}
                                            label={model}
                                            value={model}
                                            color="#000"
                                        />
                                    ))
                                ) : (
                                    <Picker.Item label="No models available" value="" color="#000" />
                                )}
                            </Picker>
                        )}
                    </View>
                </View>

                <View style={styles.formField}>
                    <Text style={styles.fieldLabel}>Vehicle Year *</Text>
                    {/* {Platform.OS === 'ios' && formData.year && (
                        <Text style={styles.selectedValueText}>Selected: {formData.year}</Text>
                    )} */}
                    <View style={[styles.pickerContainer, Platform.OS === 'ios' && styles.iosPickerContainer]}>
                        {Platform.OS === 'ios' ? (
                            <TouchableOpacity
                                style={styles.iosCustomPicker}
                                onPress={() => {
                                    const options = years.length > 0 ? years : ['No years available'];
                                    Alert.alert(
                                        'Select Vehicle Year',
                                        'Choose a vehicle year:',
                                        options.map((year: string) => ({
                                            text: year,
                                            onPress: () => updateFormField('year', year)
                                        }))
                                    );
                                }}
                            >
                                <Text style={styles.iosCustomPickerText}>
                                    {formData.year || 'Select Vehicle Year'}
                                </Text>
                                <Icon name="chevron-down" size={20} color="#666" />
                            </TouchableOpacity>
                        ) : (
                            <Picker
                                selectedValue={formData.year}
                                onValueChange={(value) => updateFormField('year', value)}
                                style={styles.picker}
                            >
                                {years.length > 0 ? (
                                    years.map((year: string, index: number) => (
                                        <Picker.Item
                                            key={`year-${index}`}
                                            label={year}
                                            value={year}
                                            color="#000"
                                        />
                                    ))
                                ) : (
                                    <Picker.Item label="No years available" value="" color="#000" />
                                )}
                            </Picker>
                        )}
                    </View>
                </View>

                <View style={styles.formField}>
                    <Text style={styles.fieldLabel}>VIN # *</Text>
                    <TextInput
                        style={[
                            styles.textInput,
                            formData.vin.length > 0 &&
                            formData.vin.length !== 17 &&
                            styles.invalidInput,
                        ]}
                        value={formData.vin}
                        onChangeText={(text) => updateFormField('vin', text.toUpperCase())}
                        placeholder="Enter 17-character VIN"
                        placeholderTextColor={COLORS.SKELETON_GRAY}

                        maxLength={17}
                        autoCapitalize="characters"
                    />
                    {formData.vin.length > 0 && formData.vin.length !== 17 && (
                        <Text style={styles.errorText}>
                            VIN must be exactly 17 characters
                        </Text>
                    )}
                </View>

                <TouchableOpacity
                    style={[
                        styles.submitButton,
                        !isFormValid() && styles.disabledButton,
                    ]}
                    onPress={handleFormSubmit}
                    disabled={!isFormValid() || isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color={COLORS.BACKGROUND.WHITE} />
                    ) : (
                        <Text style={styles.submitButtonText}>
                            Submit Verification Request
                        </Text>
                    )}
                </TouchableOpacity>

                <Text style={styles.noteText}>* All fields are required</Text>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.BACKGROUND.WHITE,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: COLORS.PRIMARY.MAIN,
        paddingVertical: Responsive.getHeight(1),
        paddingHorizontal: Responsive.getWidth(4),
        borderBottomWidth: 1,
        borderBottomColor: THEME.SECONDARY,
    },
    headerTitle: {
        fontSize: 18,
        fontFamily: FONTS.BOLD2,
        color: THEME.WHITE,
    },
    closeButton: {
        padding: Responsive.getWidth(1),
    },
    formContainer: {
        padding: Responsive.getWidth(4),
    },
    formField: {
        marginBottom: Responsive.getHeight(2.5),
    },
    fieldLabel: {
        fontSize: 14,
        fontFamily: FONTS.REGULAR2,
        color: COLORS.TEXT.PRIMARY,
        marginBottom: Responsive.getHeight(0.8),
    },
    textInput: {
        height: Responsive.getHeight(7.1),
        borderWidth: 1,
        borderColor: THEME.BLACK,
        borderRadius: 8,
        paddingHorizontal: Responsive.getWidth(3),
        fontFamily: FONTS.REGULAR2,
        fontSize: 14,
        color: THEME.BLACK,
    },
    invalidInput: {
        borderColor: COLORS.TEXT.ERROR,
    },
    errorText: {
        color: COLORS.TEXT.ERROR,
        fontFamily: FONTS.REGULAR2,
        fontSize: 12,
        marginTop: Responsive.getHeight(0.5),
    },
    pickerContainer: {
        borderWidth: 1,
        borderColor: THEME.BLACK,
        borderRadius: 8,
        overflow: 'hidden',
        backgroundColor: Platform.OS === 'ios' ? '#FFFFFF' : 'transparent',
    },
    picker: {
        height: Platform.OS === 'ios' ? Responsive.getHeight(5.5) : 'auto',
        color: '#000',
    },
    iosPickerContainer: {
        backgroundColor: '#FFFFFF',
        borderColor: '#CCCCCC',
    },
    iosPicker: {
        backgroundColor: '#FFFFFF',
        color: '#000000',
        fontSize: 16,
        fontWeight: '500',
        textAlign: 'center',
        paddingHorizontal: 10,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 8,
    },
    selectedValueText: {
        fontSize: Responsive.getFontSize(12),
        fontFamily: FONTS.REGULAR2,
        color: THEME.PRIMARY,
        marginBottom: Responsive.getHeight(0.5),
        fontStyle: 'italic',
    },
    iosCustomPicker: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CCCCCC',
        borderRadius: 8,
        paddingHorizontal: Responsive.getWidth(3),
        paddingVertical: Responsive.getHeight(1.5),
        minHeight: Responsive.getHeight(5.5),
    },
    iosCustomPickerText: {
        flex: 1,
        fontSize: Responsive.getFontSize(14),
        fontFamily: FONTS.REGULAR2,
        color: '#000000',
        textAlign: 'left',
    },
    submitButton: {
        backgroundColor: COLORS.PRIMARY.MAIN,
        paddingVertical: Responsive.getHeight(1.5),
        borderRadius: 8,
        alignItems: 'center',
        marginTop: Responsive.getHeight(3),
    },
    disabledButton: {
        backgroundColor: COLORS.SKELETON_GRAY,
    },
    submitButtonText: {
        color: COLORS.BACKGROUND.WHITE,
        fontFamily: FONTS.BOLD2,
        fontSize: 16,
    },
    noteText: {
        color: COLORS.TEXT.SECONDARY,
        fontFamily: FONTS.REGULAR2,
        fontSize: 12,
        marginTop: Responsive.getHeight(2),
        textAlign: 'center',
    },
});

export default PartsVerificationFormScreen;