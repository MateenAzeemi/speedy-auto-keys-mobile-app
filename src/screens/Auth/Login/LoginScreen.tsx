import { Text, View, TouchableOpacity, ActivityIndicator, Linking, Platform } from 'react-native';
import React, { useState } from 'react';
import { Image } from 'react-native-animatable';
import styles from './Login.styles';
import { useNavigation, useRoute } from '@react-navigation/native';
import GoogleAuthService from '../../../utils/googleSevice';
import ApiService from '../../../utils/ApiService'; // Import ApiService
import AppleAuthService from '../../../utils/appleService';
import { useAppDispatch } from '../../../redux/hooks';
import { setToken, setUser, setUserLocation } from '../../../redux/app/appAction';
import { setIsLoginModalVisible } from '../../../redux/handler/handlerAction';
import { SCREENS, CONFIG } from '../../../constants/constants'; // Import SCREENS
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import appleAuth, {
    AppleButton,
  } from '@invertase/react-native-apple-authentication';

const LoginScreen = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const [loading, setLoading] = useState(false);
    const dispatch = useAppDispatch();
    const route = useRoute<any>();

    const handleGoogleLogin = async () => {
        setLoading(true);
        const result = await GoogleAuthService.signInWithGoogle();
        setLoading(false);

        if (result?.success) {
            console.log("Login Success", result);
            dispatch(setUser(result?.user));
            dispatch(setToken(result?.token));
            dispatch(setIsLoginModalVisible(false));

            // Define role used in login/signup
            const role = result?.user?.role || 'user'; // fallback to 'user' if not provided

            // Try to fetch and store address immediately so other screens have ZIP
            try {
                const addrResp = await ApiService.GetAddress({
                    email: result?.user?.email,
                    role: role,
                }, result?.token);
                if (addrResp) {
                    let addressData = null as any;
                    if (addrResp?.profile?.address?.mailing) addressData = addrResp.profile.address.mailing;
                    else if (addrResp?.address) addressData = addrResp.address;
                    else if (addrResp?.profile?.address) addressData = addrResp.profile.address;
                    else if (addrResp?.user?.address) addressData = addrResp.user.address;
                    else addressData = addrResp;

                    if (addressData) {
                        let street = '', city = '', state = '', zip = '';
                        if (typeof addressData === 'string') {
                            try {
                                const parsed = JSON.parse(addressData);
                                street = parsed.street || parsed.street_number || '';
                                city = parsed.city || '';
                                state = parsed.state || parsed.country || '';
                                zip = parsed.zip || parsed.zip_code || '';
                            } catch {}
                        } else if (typeof addressData === 'object' && addressData !== null) {
                            street = addressData.street || addressData.street_number || '';
                            city = addressData.city || '';
                            state = addressData.state || addressData.country || '';
                            zip = addressData.zip || addressData.zip_code || '';
                        }
                        dispatch(setUserLocation({ address: { street, city, state, zip } }));
                    }
                }
            } catch (e) {
                // Non-blocking: proceed even if address fetch fails
            }

            // Check profile completeness
            const profileCheck = await ApiService.checkProfileCompleteness(result?.user?.email, role);
            console.log("Profile Check", profileCheck.isComplete);
            if (profileCheck.isComplete === false) {
                console.log("Profile is not complete, navigating to profile save");
                const redirectScreen = route.params?.redirectScreen;
                const product = route.params?.product;
                const filterData = route.params?.filterData;
                navigation.navigate(SCREENS.CREATEPROFILE, {
                    email: result?.user?.email,
                    role: role,
                    redirectScreen: redirectScreen,
                    product: product,
                    filterData: filterData,
                });
            } else {
                const redirectScreen = route.params?.redirectScreen;
                const product = route.params?.product;
                const filterData = route.params?.filterData;

                if (redirectScreen) {
                    navigation.navigate(redirectScreen, { product, filterData });
                } else {
                    navigation.navigate(SCREENS.MAKESELECTIONSCREEN);
                }
            }
        } else {
            console.log("Login Failed", result?.error);
        }
    };

    const handleAppleLogin = async () => {
        // setLoading(true);
        const result = await AppleAuthService();
        // setLoading(false);

        if (result?.success && result.user) {
            console.log("Apple Login Success", result);

            const role = "user";
            
            // Try to login first
            let apiResponse = await ApiService.Login({
                email: result.user.email,
                password: result.user.id.substring(0, 12), // Use Apple user ID as password like Google
                role: role,
            });

            // If login fails (401), try to signup
            if (apiResponse === 401) {
                console.log("Apple user not found, signing up");
                apiResponse = await ApiService.Signup({
                    name: result.user.fullName,
                    email: result.user.email,
                    image: null, // Apple doesn't provide profile image
                    password: result.user.id.substring(0, 12), // Use Apple user ID as password like Google
                    role: role,
                });
            }

            if (apiResponse?.success) {
                console.log("Apple API Success", apiResponse);

                dispatch(setUser(apiResponse?.user));
                dispatch(setToken(apiResponse?.token));
                dispatch(setIsLoginModalVisible(false));

                // Fetch and store address after Apple login as well
                try {
                    const addrResp = await ApiService.GetAddress({
                        email: apiResponse?.user?.email,
                        role: role,
                    }, apiResponse?.token);
                    if (addrResp) {
                        let addressData = null as any;
                        if (addrResp?.profile?.address?.mailing) addressData = addrResp.profile.address.mailing;
                        else if (addrResp?.address) addressData = addrResp.address;
                        else if (addrResp?.profile?.address) addressData = addrResp.profile.address;
                        else if (addrResp?.user?.address) addressData = addrResp.user.address;
                        else addressData = addrResp;

                        if (addressData) {
                            let street = '', city = '', state = '', zip = '';
                            if (typeof addressData === 'string') {
                                try {
                                    const parsed = JSON.parse(addressData);
                                    street = parsed.street || parsed.street_number || '';
                                    city = parsed.city || '';
                                    state = parsed.state || parsed.country || '';
                                    zip = parsed.zip || parsed.zip_code || '';
                                } catch {}
                            } else if (typeof addressData === 'object' && addressData !== null) {
                                street = addressData.street || addressData.street_number || '';
                                city = addressData.city || '';
                                state = addressData.state || addressData.country || '';
                                zip = addressData.zip || addressData.zip_code || '';
                            }
                            dispatch(setUserLocation({ address: { street, city, state, zip } }));
                        }
                    }
                } catch (e) {
                    // Non-blocking
                }

                // Check profile completeness
                const profileCheck = await ApiService.checkProfileCompleteness(result.user.email, role);
                console.log("Profile Check", profileCheck.isComplete);
                if (profileCheck.isComplete === false) {
                    console.log("Profile is not complete, navigating to profile save");
                    const redirectScreen = route.params?.redirectScreen;
                    const product = route.params?.product;
                    const filterData = route.params?.filterData;
                    navigation.navigate(SCREENS.CREATEPROFILE, { email: result.user.email, redirectScreen: redirectScreen, product: product, filterData: filterData });
                } else {
                    const redirectScreen = route.params?.redirectScreen;
                    const product = route.params?.product;
                    const filterData = route.params?.filterData;

                    if (redirectScreen) {
                        navigation.navigate(redirectScreen, { product, filterData });
                    } else {
                        navigation.navigate(SCREENS.MAKESELECTIONSCREEN);
                    }
                }
            } else {
                console.log("Apple API Failed", apiResponse);
            }

        } else {
            console.log("Apple Login Failed", result?.error);
        }
    }
    const handleTermsAndConditions = () => {
        Linking.openURL(CONFIG.TERMS_CONDITIONS_URL);
    };

    const handlePrivacyPolicy = () => {
        Linking.openURL(CONFIG.PRIVACY_POLICY_URL);
    };

    return (
        <View style={styles.container}>
            <View style={styles.welcomeContainer}>
                <Text style={styles.welcomeText}>Welcome</Text>
                <Text style={styles.subText}>Login to continue</Text>
            </View>

            <View style={styles.logoContainer}>
                <Image
                    source={require('../../../assets/images/PNG/Transparent_Logo-1.png')}
                    style={styles.logo}
                    animation="bounceIn"
                    duration={1500}
                    resizeMode="contain"
                />
            </View>

            <TouchableOpacity style={styles.loginButton} activeOpacity={0.7} onPress={handleGoogleLogin} disabled={loading}>
                <View style={styles.loginContent}>
                    {loading ? (
                        <ActivityIndicator color="#ffffff" />
                    ) : (
                        <>
                            <Image
                                source={require('../../../assets/icons/google.png')}
                                style={styles.googleLogo}
                                resizeMode="contain"
                            />
                            <Text style={styles.loginText}>Login with Google</Text>
                        </>
                    )}
                </View>
            </TouchableOpacity>

{/* Normal Sign in */}
{Platform.OS === "ios" && (
  <TouchableOpacity
    style={styles.appleloginButton}
    activeOpacity={0.7}
    onPress={handleAppleLogin}
    disabled={loading}
  >
    <View style={styles.loginContent}>
      <Image
        source={require("../../../assets/icons/apple.png")}
        style={styles.appleLogo}
        resizeMode="contain"
      />
      <Text style={styles.loginText}>Login with Apple</Text>
    </View>
  </TouchableOpacity>
)}


            <View style={styles.dividerContainer}>
                <View style={styles.divider} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.divider} />
            </View>

            <View style={styles.termsFooter}>
                <Text style={styles.termsText}>
                    By logging in, you agree to our{' '}
                    <Text style={styles.termsLink} onPress={handleTermsAndConditions}>
                        Terms & Conditions
                    </Text>
                    {' '}and{' '}
                    <Text style={styles.termsLink} onPress={handlePrivacyPolicy}>
                        Privacy Policy
                    </Text>
                </Text>
            </View>

            <TouchableOpacity 
            style={[styles.signupContainer, { marginBottom: insets.bottom }]} 
            activeOpacity={0.6} onPress={() => navigation.navigate('Signup')}>
                <Text style={styles.signupText}>Don't have an account? <Text style={styles.signupLink}>Sign up</Text></Text>
            </TouchableOpacity>
        </View>
    );
};

export default LoginScreen;