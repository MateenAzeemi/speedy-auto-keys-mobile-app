import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Modal,
    TextInput,
    StyleSheet,
    Dimensions,
    Alert,
    Linking,
    Platform,
    Image,
    ScrollView
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { SafeAreaWrapper } from '../../components/wrapper';
import { COLORS, SCREENS, THEME, CONFIG } from '../../constants/constants';
import Icon from 'react-native-vector-icons/Ionicons';
import { logout, setUserLocation } from '../../redux/app/appAction';
import { styles as profileStyles } from './ProfileScreen.styles';
import Header from '../../components/Header';
import ApiService from '../../utils/ApiService';
import { store, persistor } from '../../redux/store';
import GoogleAuthService from '../../utils/googleSevice';
import { Responsive } from '../../components/responsive';
import { FONTS } from '../../constants/constants';

const { width } = Dimensions.get('window');

const DeleteAccountModal = ({
    isVisible,
    onClose,
    onDeleteAccount
}: {
    isVisible: boolean,
    onClose: () => void,
    onDeleteAccount: () => void
}) => {
    const [confirmText, setConfirmText] = useState('');
    const [error, setError] = useState('');

    const handleDelete = () => {
        setError('');

        if (confirmText.toLowerCase() !== 'delete') {
            setError('Type "DELETE" to confirm account deletion');
            return;
        }

        onDeleteAccount();
        onClose();
    };

    const resetModal = () => {
        setConfirmText('');
        setError('');
        onClose();
    };

    return (
        <Modal
            transparent={true}
            visible={isVisible}      
            animationType="fade"
            onRequestClose={resetModal}
            statusBarTranslucent={true}
        >
            <View style={styles.modalBackground}>
                <View style={styles.modalContainer}>
                    <TouchableOpacity
                        style={styles.closeButton}
                        onPress={resetModal}
                    >
                        <Icon
                            name="close"
                            size={24}
                            color={COLORS.PRIMARY.MAIN}
                        />
                    </TouchableOpacity>

                    <Icon
                        name="warning"
                        size={80}
                        color={THEME.ERROR}
                        style={styles.warningIcon}
                    />

                    <Text style={styles.titleText}>Delete Account</Text>

                    <Text style={styles.subtitleText}>
                        We're sorry to see you go. Your account and all associated data will be permanently removed.
                    </Text>

                    <View style={styles.confirmContainer}>
                        <Text style={styles.confirmLabel}>
                            Type <Text style={styles.deleteText}>DELETE</Text> to confirm
                        </Text>
                        <TextInput
                            style={styles.confirmInput}
                            value={confirmText}
                            onChangeText={setConfirmText}
                            autoCapitalize="none"
                            placeholder="Confirm deletion"
                            placeholderTextColor="#888"
                        />
                    </View>

                    {error ? (
                        <Text style={styles.errorText}>{error}</Text>
                    ) : null}

                    <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={handleDelete}
                    >
                        <Text style={styles.deleteButtonText}>
                            Permanently Delete Account
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalBackground: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        // padding: 20,
    },
    modalContainer: {
        width: width * 0.9,
        backgroundColor: 'white',
        borderRadius: Responsive.moderateScale(15),
        paddingHorizontal: Responsive.getWidth(5),
        paddingVertical: Responsive.getHeight(2),
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    closeButton: {
        position: 'absolute',
        top: Responsive.getHeight(1.6),
        right: Responsive.getWidth(3),
        zIndex: 10,
    },
    warningIcon: {
        marginBottom: Responsive.getHeight(2),
    },
    titleText: {
        fontSize: Responsive.getFontSize(20),
        fontFamily: FONTS.BOLD2,
        color: THEME.ERROR,
        marginBottom: Responsive.getHeight(1.5),
        textAlign: 'center',
    },
    subtitleText: {
        fontSize: Responsive.getFontSize(14),
        color: COLORS.BLACK,
        textAlign: 'center',
        marginBottom: Responsive.getHeight(2),
        lineHeight: Responsive.getFontSize(17),
        fontFamily: FONTS.REGULAR2,
    },
    reasonInput: {
        width: '100%',
        height: 120,
        borderWidth: 1,
        borderColor: COLORS.PRIMARY.LIGHT,
        borderRadius: 10,
        padding: 15,
        marginBottom: 20,
        textAlignVertical: 'top',
    },
    confirmContainer: {
        width: '100%',
        marginBottom: Responsive.getHeight(2.3),
    },
    confirmLabel: {
        marginBottom: Responsive.getHeight(1.2),
        color: COLORS.BLACK,
        fontFamily: FONTS.REGULAR2,
        textAlign: 'center',
    },
    deleteText: {
        fontWeight: 'bold',
        color: THEME.ERROR,
    },
    confirmInput: {
        width: '100%',
        borderWidth: Responsive.moderateScale(1),
        borderColor: THEME.ERROR,
        borderRadius: Responsive.moderateScale(10),
        height: Responsive.getHeight(6),
        textAlign: 'center',
    },
    errorText: {
        color: THEME.ERROR,
        marginBottom: Responsive.getHeight(1.5),
        textAlign: 'center',
    },
    deleteButton: {
        width: '100%',
        backgroundColor: THEME.ERROR,
        borderRadius: Responsive.moderateScale(10),
        paddingVertical: Responsive.getHeight(1.5),
        paddingHorizontal: Responsive.getWidth(2),
        alignItems: 'center',
    },
    deleteButtonText: {
        color: 'white',
        fontSize: Responsive.getFontSize(14),
        fontFamily: FONTS.BOLD2,
    },
});

const ProfileScreen = () => {
    const user = useAppSelector((state) => state.appState.user);
    const { token } = useAppSelector((state) => state.appState);
    const userLocation = useAppSelector((state) => state.appState.userLocation);
    const dispatch = useAppDispatch();
    const navigation = useNavigation<any>();
    const [isDeleteAccountModalVisible, setIsDeleteAccountModalVisible] = useState(false);
    const [fetchedAddress, setFetchedAddress] = useState<any>(null);

    // Fetch address data from API
    const fetchAddressData = async () => {
        if (!user?.email || !token) {
            return;
        }

        try {
            const response = await ApiService.GetAddress({
                email: user.email,
                role: 'user'
            }, token);

            if (response?.success === true) {
                let addressData = null;
                
                if (response?.profile?.address?.mailing) {
                    addressData = response.profile.address.mailing;
                } else if (response?.address) {
                    addressData = response.address;
                } else if (response?.profile?.address) {
                    addressData = response.profile.address;
                } else if (response?.user?.address) {
                    addressData = response.user.address;
                } else if (response) {
                    addressData = response;
                }

                if (addressData) {
                    let street = '';
                    let city = '';
                    let state = '';
                    let zip = '';

                    if (typeof addressData === 'string') {
                        try {
                            const parsed = JSON.parse(addressData);
                            street = parsed.street || parsed.street_number || '';
                            city = parsed.city || '';
                            state = parsed.state || parsed.country || '';
                            zip = parsed.zip || parsed.zip_code || '';
                        } catch (err) {
                            // Handle parsing error silently
                        }
                    } else if (typeof addressData === 'object' && addressData !== null) {
                        street = addressData.street || addressData.street_number || '';
                        city = addressData.city || '';
                        state = addressData.state || addressData.country || '';
                        zip = addressData.zip || addressData.zip_code || '';
                    }

                    const parsedAddress = { street, city, state, zip };
                    setFetchedAddress(parsedAddress);
                    // Also update global userLocation so other screens (e.g., ProductDetail) have zip immediately
                    dispatch(setUserLocation({ address: parsedAddress }));
                }
            }
        } catch (error: any) {
            console.log('Error fetching address in ProfileScreen:', error);
        }
    };

    useEffect(() => {
        fetchAddressData();
    }, []);

    const handleOrdersTab = () => {
        navigation.navigate(SCREENS.ORDERS);
    };

    const handleAddressTab = () => {
        navigation.navigate(SCREENS.ADDRESS_MANAGEMENT);
    };

    const handleUpdatePhone = () => {
        navigation.navigate(SCREENS.UPDATE_PHONE);
    };

    const handleSupport = () => {
        // Linking.openURL(`tel:${'8432352366'}`);
        Linking.openURL(`mailto:${CONFIG.CUSTOMER_SUPPORT}`);
    };

    const handleRateApp = () => {
        const storeUrl = Platform.OS === 'ios'
            ? 'itms-apps://itunes.apple.com/app/idYOUR_APP_ID'
            : 'market://details?id=YOUR_PACKAGE_NAME';

        Linking.openURL(storeUrl).catch(() => {
            Linking.openURL(storeUrl.replace('market://', 'https://play.google.com/store/'));
        });
    };

    const handleTermsAndConditions = () => {
        // Linking.openURL(CONFIG.TERMS_CONDITIONS_URL);
        navigation.navigate(SCREENS.TERMSCONDITIONS);
    };

    const handlePrivacyPolicy = () => {
        navigation.navigate(SCREENS.PRIVACY_POLICY);
    };

    const handleLogout = () => {
        if (!user) {
            Alert.alert('Not Logged In', 'You are not logged in.');
            return;
        }

        Alert.alert(
            'Confirm Logout',
            'Are you sure you want to log out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        dispatch(logout());
                        await GoogleAuthService.signOut();
                        await persistor.purge();
                        await persistor.flush();
                        navigation.reset({ index: 0, routes: [{ name: SCREENS.GUESTUSER }] });
                    },
                },
            ]
            
        );
    };

    const handleDeleteAccount = async () => {
        const currentState = store.getState();
        const token = currentState.appState.token;

        if (!token) {
            Alert.alert('Error', 'You must be logged in to delete your account.');
            return;
        }

        try {
            const response = await ApiService.DeleteAccount(token);

            if (response?.status === 'success') {
                Alert.alert(
                    'Account Deleted',
                    'Your account has been successfully deleted. You will be redirected to the login screen.',
                    [
                        {
                            text: 'OK',
                            style: 'destructive',
                            onPress: async () => {
                                dispatch(logout());
                                await GoogleAuthService.signOut();
                                await persistor.purge();
                                await persistor.flush();
                                navigation.reset({ index: 0, routes: [{ name: SCREENS.GUESTUSER }] });
                            }
                        }
                    ]
                );
            } else {
                const errorMessage = response?.message ||
                    'An unexpected error occurred while deleting your account.';

                Alert.alert(
                    'Error',
                    errorMessage
                );
            }
        } catch (error: any) {
            console.error('Account deletion error:', error.message || error);

            const errorMessage = error.response?.data?.message ||
                error.message ||
                'An unexpected error occurred. Please try again later.';

            Alert.alert(
                'Error',
                errorMessage
            );
        }
    };
    const renderProfileSection = () => (
        <View style={profileStyles.profileHeader}>
            <View style={profileStyles.profileImageContainer}>
                <Image
                    source={{
                        uri: user?.image || `https://via.placeholder.com/100`,
                    }}
                    style={profileStyles.profileImage}
                />
                {!user?.image && (
                    <Icon
                        name="person"
                        size={40}
                        color={COLORS.BACKGROUND.WHITE}
                        style={profileStyles.profilePlaceholderIcon}
                    />
                )}
            </View>
            <Text style={profileStyles.userName}>{user?.name || 'Guest User'}</Text>
            <Text style={profileStyles.userEmail}>{user?.email || ''}</Text>

            {(fetchedAddress || userLocation.address) && (
                <View style={profileStyles.locationContainer}>
                    <Icon
                        name="location-outline"
                        size={16}
                        color={THEME.PRIMARY}
                    />
                    <Text style={profileStyles.locationText} numberOfLines={2}>
                        {fetchedAddress ? 
                            `${fetchedAddress.street || ''} ${fetchedAddress.city || ''}, ${fetchedAddress.state || ''}, ${fetchedAddress.zip || ''}`.trim() :
                            `Street ${userLocation.address?.street || ''} ${userLocation.address?.city || ''}, ${userLocation.address?.state || ''}, ${userLocation.address?.zip || ''}`.trim() ||
                            'Location not available'}
                    </Text>
                </View>
            )}
        </View>
    );

    const renderMenuItem = (iconName: string, title: string, onPress: () => void, showArrow = true) => (
        <TouchableOpacity style={profileStyles.menuItem} onPress={onPress}>
            <View style={profileStyles.menuItemLeft}>
                <View style={profileStyles.menuIconContainer}>
                    <Icon
                        name={iconName}
                        size={22}
                        color={COLORS.PRIMARY.MAIN}
                    />
                </View>
                <Text style={profileStyles.menuItemText}>{title}</Text>
            </View>
            {showArrow && (
                <Icon
                    name="chevron-forward"
                    size={20}
                    color="#999"
                />
            )}
        </TouchableOpacity>
    );

    return (
        <View style={profileStyles.container}>
            <Header
                showBackIcon={true}
                showAppName={true}
                showUserIcon={true}
                appName="Speedy Auto Keys"
            />
            <SafeAreaWrapper containerStyle={profileStyles.safeArea}>
                <ScrollView
                    contentContainerStyle={profileStyles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {renderProfileSection()}

                    <View style={profileStyles.menuContainer}>
                        {renderMenuItem('cart-outline', 'My Orders', handleOrdersTab)}
                        {renderMenuItem('location-outline', 'Saved Addresses', handleAddressTab)}
                        {renderMenuItem('call-outline', 'Update Phone Numbers', handleUpdatePhone)}
                        {renderMenuItem('help-circle-outline', 'Help & Support', handleSupport)}
                        {renderMenuItem('star-outline', 'Rate Our App', handleRateApp)}
                        {renderMenuItem('document-text-outline', 'Terms & Conditions', handleTermsAndConditions)}
                        {renderMenuItem('shield-checkmark-outline', 'Privacy Policy', handlePrivacyPolicy)}
                        {renderMenuItem('trash-outline', 'Delete Account', () => {
                            if (!user) {
                                Alert.alert('Not Logged In', 'You are not logged in.');
                                return;
                            }
                            setIsDeleteAccountModalVisible(true)
                        }, true)}
                    </View>

                    <TouchableOpacity
                        style={profileStyles.logoutButton}
                        onPress={handleLogout}
                    >
                        <Text style={profileStyles.logoutButtonText}>Log Out</Text>
                    </TouchableOpacity>

                    <Text style={profileStyles.versionText}>App Version 1.0.0</Text>
                </ScrollView>
            </SafeAreaWrapper>
            <DeleteAccountModal
                isVisible={isDeleteAccountModalVisible}
                onClose={() => setIsDeleteAccountModalVisible(false)}
                onDeleteAccount={handleDeleteAccount}
            />
        </View>
    );
};

export default ProfileScreen;