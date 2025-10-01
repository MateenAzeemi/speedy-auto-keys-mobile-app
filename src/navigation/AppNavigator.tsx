import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import StackNavigator from './StackNavigator';
import SplashScreen from '../screens/Splash/SplashScreen';

const AppNavigator = () => {
  const [isSplashVisible, setSplashVisible] = useState(true);
  const handleSplashEnd = () => {
    setSplashVisible(false);
  };

  return (
    <>
      {isSplashVisible ? (
        <SplashScreen onSplashEnd={handleSplashEnd} />
      ) : (
        <NavigationContainer>
          <StackNavigator />
        </NavigationContainer>
      )}
    </>
  );
};

export default AppNavigator;
