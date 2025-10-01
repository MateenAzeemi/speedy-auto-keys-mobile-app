import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../../redux/hooks';
import { SafeAreaWrapper } from '../../../components/wrapper';
import { COLORS, FONTS, SCREENS, THEME } from '../../../constants/constants';
import { Responsive } from '../../../components/responsive';
import ApiService from '../../../utils/ApiService';
import { setProfileData, setUser, setUserLocation } from '../../../redux/app/appAction';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CreateProfileScreen = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const dispatch = useAppDispatch();
    const user = useAppSelector((state) => state.appState.user);

    console.log("i am in profile screen")

    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone_number: '',
        secondary_phone_number: '',
        mailingAddress: {
            street: '',
            city: '',
            state: '',
            zipCode: '',
        },
        serviceAddress: {
            street: '',
            city: '',
            state: '',
            zipCode: '',
        },
        useMailingAsService: true,
    });
    const [loading, setLoading] = useState(false);

    // Fetch existing profile data on mount
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const role = route.params?.role || 'user';
                const response = await ApiService.checkProfileCompleteness(formData.email, role);
                if (response?.isComplete) {
                    const profile = response.profile;
                    setFormData({
                        ...formData,
                        name: profile.name || '',
                        phone_number: profile.phone || '',
                        mailingAddress: {
                            street: profile.address?.mailing?.street || '',
                            city: profile.address?.mailing?.city || '',
                            state: profile.address?.mailing?.state || '',
                            zipCode: profile.address?.mailing?.zip || '',
                        },
                        serviceAddress: {
                            street: profile.address?.service?.street || '',
                            city: profile.address?.service?.city || '',
                            state: profile.address?.service?.state || '',
                            zipCode: profile.address?.service?.zip || '',
                        },
                        useMailingAsService: profile.address?.service?.street === profile.address?.mailing?.street,
                    });
                }
            } catch (error) {
                console.log('Error fetching profile:', error);
            }
        };

        if (formData.email) {
            fetchProfile();
        }
    }, [formData.email]);

    const handleSubmit = async () => {
        // Validate required fields
        if (!formData.name || !formData.email || !formData.phone_number ||
            !formData.mailingAddress.street || !formData.mailingAddress.city ||
            !formData.mailingAddress.state || !formData.mailingAddress.zipCode) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        setLoading(true);
        try {
            const role = route.params?.role || user.role || 'user';
            // Prepare data for API
            const profileData = {
                email: formData.email,
                role,
                name: formData.name,
                phone_number: formData.phone_number,
                secondary_phone_number: formData.secondary_phone_number,
                mailing_address_street: formData.mailingAddress.street,
                mailing_address_city: formData.mailingAddress.city,
                mailing_address_state: formData.mailingAddress.state,
                mailing_address_zip: formData.mailingAddress.zipCode,
                service_address_street: formData.useMailingAsService ? formData.mailingAddress.street : formData.serviceAddress.street,
                service_address_city: formData.useMailingAsService ? formData.mailingAddress.city : formData.serviceAddress.city,
                service_address_state: formData.useMailingAsService ? formData.mailingAddress.state : formData.serviceAddress.state,
                service_address_zip: formData.useMailingAsService ? formData.mailingAddress.zipCode : formData.serviceAddress.zipCode,
            };

            // Call API to save profile
            const response = await ApiService.saveProfile(profileData);
            if (response?.success) {
                console.log("Response: ", response?.user);
                dispatch(setUser({
                    id: response?.user?.id,
                    name: response?.user?.name,
                    email: response?.user?.email,
                    email_verified_at: response?.user?.email_verified_at,
                    role: response?.user?.role,
                    status: response?.user?.status,
                    profile_completed: response?.user?.profile_completed,
                    phone_number: response?.user?.phone_number,
                    secondary_phone_number: response?.user?.secondary_phone_number,
                    company_name: response?.user?.company_name,
                    address: response?.user?.address,
                    image: response?.user?.image,
                    created_at: response?.user?.created_at,
                    updated_at: response?.user?.updated_at,
                }));

                let addressObj = {};

                try {
                    const parsed = response?.user?.address
                        ? typeof response.user.address === 'string'
                            ? JSON.parse(response.user.address)
                            : response.user.address
                        : null;

                    if (parsed && typeof parsed === 'object') {
                        // pick first address type, e.g. mailing or service
                        const firstKey = Object.keys(parsed)[0];
                        const firstAddress = parsed[firstKey];

                        addressObj = {
                            address: {
                                street: firstAddress?.street || '',
                                city: firstAddress?.city || '',
                                state: firstAddress?.state || '',
                                zip: firstAddress?.zip || '',
                            }
                        };
                    }
                } catch (e) {
                    console.log('Failed to parse address', e);
                }

                // finally:
                dispatch(setUserLocation(addressObj));


                Alert.alert('Success', 'Profile updated successfully');
                const redirectScreen = route.params?.redirectScreen;
                const product = route.params?.product;
                const filterData = route.params?.filterData;

                if (redirectScreen) {
                    navigation.navigate(redirectScreen, { product, filterData });
                } else {
                    navigation.navigate(SCREENS.MAKESELECTIONSCREEN);
                }
            } else {
                Alert.alert('Error', response?.message || 'Failed to save profile information');
            }
        } catch (error: any) {
            const msg = error?.response?.data?.message || 'Failed to save profile information';
            Alert.alert('Error', msg);
        }
        finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaWrapper>
            <ScrollView style={styles.container}>
                <Text style={styles.title}>Profile Information</Text>

                <Text style={styles.label}>Full Name *</Text>
                <TextInput
                    style={styles.input}
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                    placeholder="Enter your full name"
                    placeholderTextColor={COLORS.SKELETON_GRAY}
                />

                <Text style={styles.label}>Email Address *</Text>
                <TextInput
                    style={styles.input}
                    value={formData.email}
                    onChangeText={(text) => setFormData({ ...formData, email: text })}
                    placeholder="Enter your email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={false} // Optional: make email non-editable
                    placeholderTextColor={COLORS.SKELETON_GRAY}
                />

                <Text style={styles.label}>Primary Phone Number *</Text>
                <TextInput
                    style={styles.input}
                    value={formData.phone_number}
                    onChangeText={(text) => setFormData({ ...formData, phone_number: text })}
                    placeholder="Enter your phone number"
                    keyboardType="phone-pad"
                    placeholderTextColor={COLORS.SKELETON_GRAY}
                />

                <Text style={styles.label}>Secondary Phone Number (Optional) </Text>
                <TextInput
                    style={styles.input}
                    value={formData.secondary_phone_number}
                    onChangeText={(text) => setFormData({ ...formData, secondary_phone_number: text })}
                    placeholder="Enter your phone number"
                    keyboardType="phone-pad"
                    placeholderTextColor={COLORS.SKELETON_GRAY}
                />

                <Text style={styles.sectionTitle}>Mailing Address</Text>

                <Text style={styles.label}>Street Address *</Text>
                <TextInput
                    style={styles.input}
                    value={formData.mailingAddress.street}
                    onChangeText={(text) => setFormData({
                        ...formData,
                        mailingAddress: { ...formData.mailingAddress, street: text }
                    })}
                    placeholder="Enter street address"
                    placeholderTextColor={COLORS.SKELETON_GRAY}

                />

                <Text style={styles.label}>City *</Text>
                <TextInput
                    style={styles.input}
                    value={formData.mailingAddress.city}
                    onChangeText={(text) => setFormData({
                        ...formData,
                        mailingAddress: { ...formData.mailingAddress, city: text }
                    })}
                    placeholder="Enter city"
                    placeholderTextColor={COLORS.SKELETON_GRAY}

                />

                <Text style={styles.label}>State *</Text>
                <TextInput
                    style={styles.input}
                    value={formData.mailingAddress.state}
                    onChangeText={(text) => setFormData({
                        ...formData,
                        mailingAddress: { ...formData.mailingAddress, state: text }
                    })}
                    placeholder="Enter state"
                    placeholderTextColor={COLORS.SKELETON_GRAY}
                />

                <Text style={styles.label}>ZIP Code *</Text>
                <TextInput
                    style={styles.input}
                    value={formData.mailingAddress.zipCode}
                    onChangeText={(text) => setFormData({
                        ...formData,
                        mailingAddress: { ...formData.mailingAddress, zipCode: text }
                    })}
                    placeholder="Enter ZIP code"
                    keyboardType="numeric"
                    placeholderTextColor={COLORS.SKELETON_GRAY}
                />


                {!formData.useMailingAsService && (
                    <>
                        <Text style={styles.label}>Street Address</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.serviceAddress.street}
                            onChangeText={(text) => setFormData({
                                ...formData,
                                serviceAddress: { ...formData.serviceAddress, street: text }
                            })}
                            placeholder="Enter street address"
                            placeholderTextColor={COLORS.SKELETON_GRAY}
                        />

                        <Text style={styles.label}>City</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.serviceAddress.city}
                            onChangeText={(text) => setFormData({
                                ...formData,
                                serviceAddress: { ...formData.serviceAddress, city: text }
                            })}
                            placeholder="Enter city"
                        />

                        <Text style={styles.label}>State</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.serviceAddress.state}
                            onChangeText={(text) => setFormData({
                                ...formData,
                                serviceAddress: { ...formData.serviceAddress, state: text }
                            })}
                            placeholder="Enter state"
                        />

                        <Text style={styles.label}>ZIP Code</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.serviceAddress.zipCode}
                            onChangeText={(text) => setFormData({
                                ...formData,
                                serviceAddress: { ...formData.serviceAddress, zipCode: text }
                            })}
                            placeholder="Enter ZIP code"
                            keyboardType="numeric"
                        />
                    </>
                )}

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled, { marginBottom: insets.bottom }]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    <Text style={styles.buttonText}>
                        {loading ? 'Saving...' : 'Save Profile'}
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: Responsive.moderateScale(16),
    },
    title: {
        fontSize: Responsive.moderateScale(24),
        fontFamily: FONTS.BOLD2,
        marginBottom: Responsive.moderateScale(20),
    },
    sectionTitle: {
        fontSize: Responsive.moderateScale(20),
        fontFamily: FONTS.BOLD2,
        marginTop: Responsive.moderateScale(20),
        marginBottom: Responsive.moderateScale(10),
    },
    label: {
        fontFamily: FONTS.BOLD2,
        marginBottom: Responsive.moderateScale(5),
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        padding: Responsive.moderateScale(10),
        marginBottom: Responsive.moderateScale(15),
        fontFamily: FONTS.REGULAR2,
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Responsive.moderateScale(15),
    },
    checkbox: {
        width: Responsive.moderateScale(20),
        height: Responsive.moderateScale(20),
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 3,
        marginRight: Responsive.moderateScale(10),
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxChecked: {
        backgroundColor: THEME.PRIMARY,
        borderColor: THEME.PRIMARY,
    },
    checkmark: {
        color: '#fff',
        fontSize: Responsive.moderateScale(14),
    },
    button: {
        backgroundColor: THEME.PRIMARY,
        padding: Responsive.moderateScale(15),
        borderRadius: 10,
        alignItems: 'center',
        marginVertical: Responsive.moderateScale(20),
    },
    buttonDisabled: {
        backgroundColor: '#ccc',
    },
    buttonText: {
        color: '#fff',
        fontFamily: FONTS.BOLD2,
        fontSize: Responsive.moderateScale(16),
    },
});

export default CreateProfileScreen;