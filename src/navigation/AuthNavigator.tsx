import React from 'react';
import { CardStyleInterpolators, createStackNavigator } from '@react-navigation/stack';
import { SCREENS } from '../constants/constants';
import LoginScreen from '../screens/Auth/Login/LoginScreen';
import { SignupScreen } from '../screens';
import StackNavigator from './StackNavigator';
import CreateProfileScreen from '../screens/Auth/Signup/CreateProfileScreen';
const Stack = createStackNavigator<any>();

const AuthNavigator = () => {
    return (
        <Stack.Navigator
            initialRouteName={SCREENS.LOGIN}
            screenOptions={{
                cardStyleInterpolator: CardStyleInterpolators.forFadeFromBottomAndroid,
                transitionSpec: {
                    open: { animation: 'timing', config: { duration: 300 } },
                    close: { animation: 'timing', config: { duration: 300 } },
                },
                gestureEnabled: true,
                headerShown: false,
            }}
        >
            {/* Commented out duplicate screens to prevent jerk effect on Android */}
            {/* These screens are already defined in StackNavigator */}
            {/* <Stack.Screen name={SCREENS.LOGIN} component={LoginScreen} /> */}
            {/* <Stack.Screen name={SCREENS.SIGNUP} component={SignupScreen} /> */}
            <Stack.Screen name={SCREENS.CREATEPROFILE} component={CreateProfileScreen} />
            {/* <Stack.Screen name={SCREENS.STACKNAVIGATOR} component={StackNavigator} /> */}

        </Stack.Navigator>
    );
};

export default AuthNavigator;
