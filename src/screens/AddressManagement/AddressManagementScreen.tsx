import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TextInput,
    Alert,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { SafeAreaWrapper } from '../../components/wrapper';
import { SCREENS, COLORS, FONTS, THEME } from '../../constants/constants';
import Header from '../../components/Header';
import { setUserLocation, setShippingAddress } from '../../redux/app/appAction';
import { Responsive } from '../../components/responsive';
import { styles } from './AddressManagement.styles';
import { API } from '../../constants/constants';
import ApiService from '../../utils/ApiService';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Address {
    id: string;
    street_number: string;
    city: string;
    country: string;
    zip?: string;
    type?: string;
}

const AddressManagementScreen = () => {

    const insets = useSafeAreaInsets();
    const dispatch = useAppDispatch();
    const { user, token } = useAppSelector((state) => state.appState);
    const userLocation = useAppSelector((state) => state.appState.userLocation);
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(false);
    const [fetchingData, setFetchingData] = useState(true);
    const navigation = useNavigation<any>();

    // Fetch address data from API
    const fetchAddressData = async () => {
        if (!user?.email || !token) {
            setFetchingData(false);
            return;
        }

        setFetchingData(true);
        try {
            const response = await ApiService.GetAddress({
                email: user.email,
                role: 'user'
            }, token);

            if (response?.success === true) {
                console.log('GetAddress API Response:', JSON.stringify(response, null, 2));
                let addressData = null;
                
                // Try to find the best address data source
                if (response?.profile?.address?.mailing) {
                    addressData = response.profile.address.mailing;
                    console.log('Using profile.address.mailing');
                } else if (response?.profile?.address?.shipping) {
                    addressData = response.profile.address.shipping;
                    console.log('Using profile.address.shipping');
                } else if (response?.address) {
                    addressData = response.address;
                    console.log('Using response.address');
                } else if (response?.profile?.address) {
                    addressData = response.profile.address;
                    console.log('Using profile.address');
                } else if (response?.user?.address) {
                    addressData = response.user.address;
                    console.log('Using user.address');
                } else if (response) {
                    addressData = response;
                    console.log('Using entire response');
                }
                
                console.log('Extracted addressData:', addressData);
                
                // Log all possible fields that might contain address data
                if (response?.profile) {
                    console.log('Profile data:', response.profile);
                }
                if (response?.user) {
                    console.log('User data:', response.user);
                }
                if (response?.address) {
                    console.log('Address data:', response.address);
                }
                
                // Check for shipping address fields in the response
                const responseKeys = Object.keys(response);
                console.log('All response keys:', responseKeys);
                
                // Look for any fields that might contain shipping address
                responseKeys.forEach(key => {
                    if (key.toLowerCase().includes('shipping') || key.toLowerCase().includes('mailing')) {
                        console.log(`Found address-related key: ${key}`, response[key]);
                    }
                });

                if (addressData) {
                    let serviceStreet = '';
                    let serviceCity = '';
                    let serviceState = '';
                    let serviceZip = '';
                    
                    let shippingStreet = '';
                    let shippingCity = '';
                    let shippingState = '';
                    let shippingZip = '';

                    if (typeof addressData === 'string') {
                        try {
                            const parsed = JSON.parse(addressData);
                            serviceStreet = parsed.street || parsed.street_number || '';
                            serviceCity = parsed.city || '';
                            serviceState = parsed.state || parsed.country || '';
                            serviceZip = parsed.zip || parsed.zip_code || '';
                            
                            // Try to get shipping address from parsed data
                            shippingStreet = parsed.shipping_street || parsed.shipping_address_street || '';
                            shippingCity = parsed.shipping_city || parsed.shipping_address_city || '';
                            shippingState = parsed.shipping_state || parsed.shipping_address_state || '';
                            shippingZip = parsed.shipping_zip || parsed.shipping_address_zip || '';
                        } catch (err) {
                            // Handle parsing error silently
                        }
                    } else if (typeof addressData === 'object' && addressData !== null) {
                        serviceStreet = addressData.street || addressData.street_number || '';
                        serviceCity = addressData.city || '';
                        serviceState = addressData.state || addressData.country || '';
                        serviceZip = addressData.zip || addressData.zip_code || '';
                        
                        // Try to get shipping address from object data
                        shippingStreet = addressData.shipping_street || addressData.shipping_address_street || '';
                        shippingCity = addressData.shipping_city || addressData.shipping_address_city || '';
                        shippingState = addressData.shipping_state || addressData.shipping_address_state || '';
                        shippingZip = addressData.shipping_zip || addressData.shipping_address_zip || '';
                    }
                    
                    // Also check if shipping address data exists elsewhere in the response
                    if (!shippingStreet && !shippingCity && !shippingState && !shippingZip) {
                        // Try to find shipping address in other parts of the response
                        if (response?.profile?.address?.shipping) {
                            const shippingAddr = response.profile.address.shipping;
                            shippingStreet = shippingAddr.street || shippingAddr.street_number || '';
                            shippingCity = shippingAddr.city || '';
                            shippingState = shippingAddr.state || shippingAddr.country || '';
                            shippingZip = shippingAddr.zip || shippingAddr.zip_code || '';
                            console.log('Found shipping address in profile.address.shipping');
                        } else if (response?.shipping_address) {
                            const shippingAddr = response.shipping_address;
                            shippingStreet = shippingAddr.street || shippingAddr.street_number || '';
                            shippingCity = shippingAddr.city || '';
                            shippingState = shippingAddr.state || shippingAddr.country || '';
                            shippingZip = shippingAddr.zip || shippingAddr.zip_code || '';
                            console.log('Found shipping address in response.shipping_address');
                        } else {
                            // If shipping address is still empty, pre-fill with service address
                            shippingStreet = serviceStreet;
                            shippingCity = serviceCity;
                            shippingState = serviceState;
                            shippingZip = serviceZip;
                            console.log('Pre-filled shipping address with service address data as it was empty.');
                        }
                    }

                    console.log('Service Address Data:', { serviceStreet, serviceCity, serviceState, serviceZip });
                    console.log('Shipping Address Data:', { shippingStreet, shippingCity, shippingState, shippingZip });
                    
                    setAddresses([
                        {
                            id: 'service-0',
                            street_number: serviceStreet,
                            city: serviceCity,
                            country: serviceState,
                            zip: serviceZip,
                            type: 'SERVICE ADDRESS',
                        },
                        {
                            id: 'shipping-0',
                            street_number: shippingStreet,
                            city: shippingCity,
                            country: shippingState,
                            zip: shippingZip,
                            type: 'SHIPPING ADDRESS',
                        },
                    ]);
                } else {
                    setAddresses([
                        {
                            id: 'service-0',
                            street_number: '',
                            city: '',
                            country: '',
                            zip: '',
                            type: 'SERVICE ADDRESS',
                        },
                        {
                            id: 'shipping-0',
                            street_number: '',
                            city: '',
                            country: '',
                            zip: '',
                            type: 'SHIPPING ADDRESS',
                        },
                    ]);
                }
            } else {
                setAddresses([
                    {
                        id: 'service-0',
                        street_number: '',
                        city: '',
                        country: '',
                        zip: '',
                        type: 'SERVICE ADDRESS',
                    },
                    {
                        id: 'shipping-0',
                        street_number: '',
                        city: '',
                        country: '',
                        zip: '',
                        type: 'SHIPPING ADDRESS',
                    },
                ]);
            }
        } catch (error: any) {
            const msg = error?.response?.data?.message || 'Failed to fetch address data';
            Alert.alert('Error', msg);
            setAddresses([
                {
                    id: 'service-0',
                    street_number: '',
                    city: '',
                    country: '',
                    zip: '',
                    type: 'SERVICE ADDRESS',
                },
                {
                    id: 'shipping-0',
                    street_number: '',
                    city: '',
                    country: '',
                    zip: '',
                    type: 'SHIPPING ADDRESS',
                },
            ]);
        } finally {
            setFetchingData(false);
        }
    };

    useEffect(() => {
        fetchAddressData();
    }, []);

    const handleFieldChange = (id: string, field: keyof Address, value: string) => {
        const updated = addresses.map((addr) =>
            addr.id === id ? { ...addr, [field]: value } : addr
        );
        setAddresses(updated);
    };

    const handleSave = async () => {
        if (addresses.length === 0) return;

        setLoading(true);
        try {
            const serviceAddr = addresses[0]; 
            const shippingAddr = addresses[1];
            
            const serviceFlatAddress = {
                street: serviceAddr.street_number,
                city: serviceAddr.city,
                state: serviceAddr.country,
                zip: serviceAddr.zip,
            };

            const shippingFlatAddress = {
                street: shippingAddr.street_number,
                city: shippingAddr.city,
                state: shippingAddr.country,
                zip: shippingAddr.zip,
            };

            // Call UpdateAddress API
            const updateData = {
                email: user.email,
                role: 'user',
                mailing_address_street: serviceAddr.street_number,
                mailing_address_city: serviceAddr.city,
                mailing_address_state: serviceAddr.country,
                mailing_address_zip: serviceAddr.zip,
                shipping_address_street: shippingAddr.street_number,
                shipping_address_city: shippingAddr.city,
                shipping_address_state: shippingAddr.country,
                shipping_address_zip: shippingAddr.zip,
            };

            const response = await ApiService.UpdateAddress(updateData, token);
            
            if (response?.success) {
                console.log('UpdateAddress API Response Success:', response);
                console.log('Address updated successfully for user:', user.email);
                
                // Update local state
                dispatch(setUserLocation({ address: serviceFlatAddress }));
                dispatch(setShippingAddress({ address: shippingFlatAddress }));

                navigation.reset({
                    index: 0,
                    routes: [
                        {
                            name: SCREENS.BOTTOMTAB,
                            state: {
                                routes: [
                                    {
                                        name: SCREENS.PROFILE,
                                    },
                                ],
                            },
                        },
                    ],
                });

                Alert.alert('Success', 'Address saved successfully');
            } else {
                console.log('UpdateAddress API Response Error:', response);
                Alert.alert('Error', response?.message || 'Failed to update address');
            }
        } catch (error: any) {
            const msg = error?.response?.data?.message || 'Failed to save address';
            Alert.alert('Error', msg);
        } finally {
            setLoading(false);
        }
    };

    const renderAddressForm = ({ item }: { item: Address }) => (
        <View style={styles.addressItem}>
            <Text style={styles.addressName}>{item.type?.toUpperCase()}</Text>

            <TextInput
                style={styles.editableInput}
                value={item.street_number}
                onChangeText={(text) => handleFieldChange(item.id, 'street_number', text)}
                placeholder="Street Number"
                placeholderTextColor={COLORS.SKELETON_GRAY}
            />
            <TextInput
                style={styles.editableInput}
                value={item.city}
                onChangeText={(text) => handleFieldChange(item.id, 'city', text)}
                placeholder="City"
                placeholderTextColor={COLORS.SKELETON_GRAY}
            />
            <TextInput
                style={styles.editableInput}
                value={item.country}
                onChangeText={(text) => handleFieldChange(item.id, 'country', text)}
                placeholder="State"
                placeholderTextColor={COLORS.SKELETON_GRAY}
            />
            <TextInput
                style={styles.editableInput}
                value={item.zip}
                onChangeText={(text) => {
                    const sanitized = text.replace(/\D/g, '').slice(0, 5);
                    handleFieldChange(item.id, 'zip', sanitized);
                }}
                placeholder="Zip Code"
                keyboardType="numeric"
                placeholderTextColor={COLORS.SKELETON_GRAY}
            />
        </View>
    );

    // if (fetchingData) {
    //     return (
    //         <SafeAreaWrapper containerStyle={styles.safeArea}>
    //             <Header
    //                 showBackIcon={true}
    //                 showAppName={true}
    //                 showUserIcon={true}
    //                 appName="Addresses"
    //             />
    //             <View style={styles.container}>
    //                 <View style={styles.loadingContainer}>
    //                     <Text style={styles.loadingText}>Loading addresses...</Text>
    //                 </View>
    //             </View>
    //         </SafeAreaWrapper>
    //     );
    // }

    if (!user) {
        return (
            <View style={styles.safeArea}>
                <Header
                    showBackIcon={true}
                    showAppName={true}
                    showUserIcon={true}
                    appName="Addresses"
                />
                <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
                    <Text style={styles.logintxt}>You are not logged in, please login to save your address.</Text>
                    <TouchableOpacity 
                        style={[styles.saveButton]}
                        onPress={() => navigation.navigate(SCREENS.LOGIN)}
                    >
                        <Text style={styles.saveButtonText}>Go to Login</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.safeArea}>
            <Header
                showBackIcon={true}
                showAppName={true}
                showUserIcon={true}
                appName="Addresses"
            />
            <View style={styles.container}>
                <FlatList
                    data={addresses}
                    renderItem={renderAddressForm}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.addressList}
                />

                <TouchableOpacity 
                    style={[styles.saveButton, loading && styles.saveButtonDisabled, { marginBottom: insets.bottom }]} 
                    onPress={handleSave}
                    disabled={loading}
                >
                    <Text style={styles.saveButtonText}>
                        {loading ? 'Saving...' : 'Save Address'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default AddressManagementScreen;
