import React from 'react';
import { CardStyleInterpolators, createStackNavigator } from '@react-navigation/stack';
import { SCREENS } from '../constants/constants';
import { StatusBar } from 'react-native';
import HomeScreen from '../screens/Home/HomeScreen';
import MakeSelectionScreen from '../screens/DetailSelections/MakeSelection/MakeSelectionScreen';
import PartsVerificationFormScreen from '../screens/PartsVerification/PartsVerificationFormScreen';
import ProductDetailScreen from '../screens/ProductDetail/ProductDetail';
import AppointmentScheduling from '../screens/Appointment/AppointmentScheduling';
import FinalizeOrder from '../screens/FinzalizeOrder/FinalizeOrderScreen';
import BottomTabNavigator from './BottomTabNavigator';
import CartScreen from '../screens/Cart/CartScreen';
import YearSelectionScreen from '../screens/DetailSelections/YearSelection/YearSelectionScreen';
import ModelSelectionScreen from '../screens/DetailSelections/ModelSelection/ModelSelectionScreen';
import OrderHistoryScreen from '../screens/Orders/OrderHistoryScreen';
import AddressManagementScreen from '../screens/AddressManagement/AddressManagementScreen';
import { useAppSelector } from '../redux/hooks';
import CreateProfileScreen from '../screens/Auth/Signup/CreateProfileScreen';
import LoginScreen from '../screens/Auth/Login/LoginScreen';
import { SignupScreen } from '../screens';
import UpdatePhoneScreen from '../screens/Profile/UpdatePhoneScreen';
import { TermsConditionsScreen } from '../screens/Cart/components/Terms&Conditions/Terms&Conditions';
import { PrivacyPolicyScreen } from '../screens/Profile/PrivacyPolicyScreen';
import GuestUser from '../screens/GuestUser/GuestUser';

type RootStackParamList = {
  [key: string]: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const StackNavigator = () => {
    const { user, token } = useAppSelector((state) => state.appState);
    // Treat presence of either a user object or a non-empty token as logged-in
    const isLoggedIn = Boolean(token?.token) || Boolean(user);
    const initialRoute = isLoggedIn ? SCREENS.MAKESELECTIONSCREEN : SCREENS.GUESTUSER;
    return (
        <>
            <StatusBar hidden={true} />
            <Stack.Navigator
                initialRouteName={initialRoute}
                screenOptions={{
                    // Use a more stable interpolator for Android to prevent jerk effect
                    cardStyleInterpolator: CardStyleInterpolators.forFadeFromBottomAndroid,
                    transitionSpec: {
                        open: { animation: 'timing', config: { duration: 300 } },
                        close: { animation: 'timing', config: { duration: 300 } },
                    },
                    headerShown: false,
                    // Add these options to improve Android performance
                    gestureEnabled: true,
                    gestureDirection: 'horizontal',
                }}
            >

                <Stack.Screen name={SCREENS.HOME} component={HomeScreen} />
                <Stack.Screen name={SCREENS.LOGIN} component={LoginScreen} />
                <Stack.Screen name={SCREENS.GUESTUSER} component={GuestUser} />
                <Stack.Screen name={SCREENS.SIGNUP} component={SignupScreen} />
                <Stack.Screen name={SCREENS.MODELSELECTIONSCREEN} component={ModelSelectionScreen} />
                <Stack.Screen name={SCREENS.MAKESELECTIONSCREEN} component={MakeSelectionScreen} />
                <Stack.Screen name={SCREENS.YEARSELECTIONSCREEN} component={YearSelectionScreen} />
                <Stack.Screen name={SCREENS.PARTSVERIFICATIONFORMSCREEN} component={PartsVerificationFormScreen} />
                {/* <Stack.Screen name={SCREENS.PRODUCTDETAIL} component={ProductDetailScreen as any} /> */}
                <Stack.Screen name={SCREENS.APPOINTMENTSCHEDULING} component={AppointmentScheduling as any} />
                <Stack.Screen name={SCREENS.FINALIZEORDER} component={FinalizeOrder as any} />
                <Stack.Screen name={SCREENS.CARTSCREEN} component={CartScreen} />
                <Stack.Screen name={SCREENS.BOTTOMTAB} component={BottomTabNavigator} />
                <Stack.Screen name={SCREENS.ORDERS} component={OrderHistoryScreen} />
                <Stack.Screen name={SCREENS.ADDRESS_MANAGEMENT} component={AddressManagementScreen} />
                <Stack.Screen name={SCREENS.CREATEPROFILE} component={CreateProfileScreen} />
                <Stack.Screen name={SCREENS.UPDATE_PHONE} component={UpdatePhoneScreen} />
                <Stack.Screen name={SCREENS.TERMSCONDITIONS} component={TermsConditionsScreen} />
                <Stack.Screen name={SCREENS.PRIVACY_POLICY} component={PrivacyPolicyScreen} />
            </Stack.Navigator>
        </>
    );
};


export default StackNavigator;
