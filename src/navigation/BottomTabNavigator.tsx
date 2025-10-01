import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SCREENS, THEME } from '../constants/constants';
import HomeStackNavigator from './HomeStackNavigator';
import Icon from 'react-native-vector-icons/Ionicons';
import Feather from 'react-native-vector-icons/Feather';
import CartScreen from '../screens/Cart/CartScreen';
import {useAppSelector} from '../redux/hooks';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import {Responsive} from '../components/responsive';
import HomeStackNavigator from './HomeStackNavigator';

const Tab = createBottomTabNavigator();

const BottomTabNavigator = () => {
  const cartItemCount = useAppSelector(state =>
    state.cartState.items.reduce(
      (total: number, item: any) => total + item.quantity,
      0,
    ),
  );
  return (
    <Tab.Navigator
      initialRouteName={SCREENS.HOME}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: THEME.PRIMARY, // Active tab color set to the primary color
        tabBarInactiveTintColor: 'gray', // Inactive tab color (optional)
      }}>
      <Tab.Screen
        name={SCREENS.HOME}
        component={HomeStackNavigator}
        options={{
          tabBarIcon: ({color, size}) => (
            <Icon name="home-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name={SCREENS.CARTSCREEN}
        component={CartScreen}
        options={{
          tabBarIcon: ({color, size}) => (
            <Icon name="cart-outline" color={color} size={size} />
          ),
          tabBarBadge: cartItemCount > 0 ? cartItemCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: THEME.PRIMARY, // Change badge background
            color: 'white', // Text color (may not work on all devices, backup with text color utility)
            fontSize: Responsive.getFontSize(10),
            minWidth: Responsive.getWidth(1.6),
            height: Responsive.getHeight(2),
            lineHeight: Responsive.getHeight(2),
            paddingHorizontal: Responsive.getWidth(1),
            borderRadius: Responsive.moderateScale(8),
            textAlign: 'center',
          },
        }}
      />
      <Tab.Screen
        name={SCREENS.PROFILE}
        component={ProfileScreen}
        options={{
          tabBarIcon: ({color, size}) => (
            <Feather name="user" color={color} size={size} />
          ),
          tabBarBadgeStyle: {
            backgroundColor: THEME.PRIMARY, // Change badge background
            color: 'white', // Text color (may not work on all devices, backup with text color utility)
            fontSize: 10,
            minWidth: 15,
            height: 15,
            lineHeight: 15,
            paddingHorizontal: 4,
            borderRadius: 8,
            textAlign: 'center',
          },
        }}
      />

      {/* <Tab.Screen
        name={SCREENS.FINALIZEORDER}
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="person-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name={SCREENS.PRODUCTDETAIL}
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="chatbubble-outline" color={color} size={size} />
          ),
        }}
      /> */}
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
