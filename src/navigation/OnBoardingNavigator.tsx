import React from 'react';
import { CardStyleInterpolators, createStackNavigator } from '@react-navigation/stack';
import { SCREENS } from '../constants/constants';
import OnBoardingLocation from '../screens/OnBoarding/OnBoardingLocation';
import StackNavigator from './StackNavigator';
const Stack = createStackNavigator<any>();


const OnBoardingNavigator = () => {
    return (
        <Stack.Navigator
            initialRouteName={SCREENS.ONBOARDINGLOCATION}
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
            <Stack.Screen name={SCREENS.ONBOARDINGLOCATION} component={OnBoardingLocation} />
            <Stack.Screen name={SCREENS.STACKNAVIGATOR} component={StackNavigator} />
        </Stack.Navigator>
    );
};

export default OnBoardingNavigator;
