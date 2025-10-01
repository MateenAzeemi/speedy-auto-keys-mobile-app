import React from 'react';
import { CardStyleInterpolators, createStackNavigator } from '@react-navigation/stack';
import { SCREENS } from '../constants/constants';
import HomeScreen from '../screens/Home/HomeScreen';
import ProductDetailScreen from '../screens/ProductDetail/ProductDetail';

const Stack = createStackNavigator<any>();

const HomeStackNavigator = () => {
	return (
		<Stack.Navigator
			initialRouteName={SCREENS.HOME}
			screenOptions={{
				headerShown: false,
				cardStyleInterpolator: CardStyleInterpolators.forFadeFromBottomAndroid,
				transitionSpec: {
					open: { animation: 'timing', config: { duration: 300 } },
					close: { animation: 'timing', config: { duration: 300 } },
				},
				gestureEnabled: true,
				gestureDirection: 'horizontal',
			}}
		>
			<Stack.Screen name={SCREENS.HOME} component={HomeScreen} />
			<Stack.Screen name={SCREENS.PRODUCTDETAIL} component={ProductDetailScreen as any} />
		</Stack.Navigator>
	);
};

export default HomeStackNavigator;
