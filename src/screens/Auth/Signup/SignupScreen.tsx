import { Text, View, TouchableOpacity, ActivityIndicator, Linking, Platform } from 'react-native';
import React, { useState } from 'react';
import { Image } from 'react-native-animatable';
import styles from './Signup.styles';
import { useNavigation } from '@react-navigation/native';
import GoogleAuthService from '../../../utils/googleSevice';
import { useAppDispatch } from '../../../redux/hooks';
import { setToken, setUser } from '../../../redux/app/appAction';
import { setIsLoginModalVisible } from '../../../redux/handler/handlerAction';
import ApiService from '../../../utils/ApiService';
import { SCREENS, CONFIG } from '../../../constants/constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppleAuthService from '../../../utils/appleService';
// import { AppleButton } from '@invertase/react-native-apple-authentication';
import appleAuth, {
  AppleButton,
  AppleAuthRequestOperation,
  AppleAuthRequestScope,
  AppleAuthCredentialState,
} from '@invertase/react-native-apple-authentication';


const SignupScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch();

  const handleGoogleLogin = async () => {
    setLoading(true);
    const result = await GoogleAuthService.signInWithGoogle();
    setLoading(false);

    if (result?.success) {
      console.log("Signup Success", result);

      dispatch(setUser(result?.user));
      dispatch(setToken(result?.token));
      dispatch(setIsLoginModalVisible(false))

      const role = result?.user?.role || 'user';

      // Check profile completeness
      const profileCheck = await ApiService.checkProfileCompleteness(result?.user?.email, role);
      console.log("Profile Check", profileCheck.isComplete);
      if (profileCheck.isComplete === false) {
        console.log("Profile is not complete, navigating to profile save");
        navigation.navigate(SCREENS.CREATEPROFILE, { email: result?.user?.email });
      } else {
        navigation.navigate(SCREENS.HOME);
      }

    } else {
      console.log("Login Failed", result?.error);
    }
  };

  const handleTermsAndConditions = () => {
    Linking.openURL(CONFIG.TERMS_CONDITIONS_URL);
  };

  const handlePrivacyPolicy = () => {
    Linking.openURL(CONFIG.PRIVACY_POLICY_URL);
  };


  const handleAppleLogin = async () => {
    // setLoading(true);
    const result = await AppleAuthService();
    // setLoading(false);

    if (result?.success && result.user) {
      console.log("Apple Signup Success", result);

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

        // Check profile completeness
        const profileCheck = await ApiService.checkProfileCompleteness(result.user.email, role);
        console.log("Profile Check", profileCheck.isComplete);
        if (profileCheck.isComplete === false) {
          console.log("Profile is not complete, navigating to profile save");
          navigation.navigate(SCREENS.CREATEPROFILE, { email: result.user.email });
        } else {
          navigation.navigate(SCREENS.HOME);
        }
      } else {
        console.log("Apple API Failed", apiResponse);
      }

    } else {
      console.log("Apple Login Failed", result?.error);
    }
  }


  return (
    <View style={styles.container}>
      <View style={styles.welcomeContainer}>
        <Text style={styles.welcomeText}>Welcome</Text>
        <Text style={styles.subText}>Sign up to continue</Text>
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

      <TouchableOpacity
        style={styles.loginButton}
        activeOpacity={0.7}
        onPress={handleGoogleLogin}
        disabled={loading}
      >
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
              <Text style={styles.loginText}>Sign up with Google</Text>
            </>
          )}
        </View>
      </TouchableOpacity>

      {/* Apple signup */}
{/* <AppleButton
  buttonStyle={AppleButton.Style.BLACK}
  buttonType={AppleButton.Type.SIGN_IN}
  style={{
    width: '94%',
    height: 44,
    borderRadius: 40,
    marginTop: 4,
  }}
  onPress={handleAppleLogin}
/>


*/}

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
      <Text style={styles.loginText}>Sign up with Apple</Text>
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
          By signing up, you agree to our{' '}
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
        activeOpacity={0.6}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.signupText}>
          If you already have an account? <Text style={styles.signupLink}>Login</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default SignupScreen;