import React, { useEffect } from "react";
import { enableScreens } from "react-native-screens";
import { Provider } from "react-redux";
import { PersistGate } from 'redux-persist/integration/react'
import SystemNavigationBar from 'react-native-system-navigation-bar';
import { persistor, store } from "./redux/store";
import AppNavigator from "./navigation/AppNavigator";
import { StatusBar } from "react-native";
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { StripeProvider } from '@stripe/stripe-react-native';
import { initializeErrorHandling } from './utils/errorHandler';


enableScreens();
GoogleSignin.configure({
  webClientId: '184513180239-h2mjfh0kiuf48ncsr1ojn6pdtgmgqmja.apps.googleusercontent.com',
  iosClientId: '184513180239-gh6m8v1nqe2urmlu54m9oqceqaikpua2.apps.googleusercontent.com',
  scopes: ['profile', 'email'],
  offlineAccess: true,
});

const FetchData = () => {
  useEffect(() => {
    const hideNavBar = async () => {
      SystemNavigationBar.setNavigationColor('transparent', 'dark', 'both');
      StatusBar.setHidden(false)
    };

    hideNavBar();
    const interval = setInterval(hideNavBar, 5000);
    return () => clearInterval(interval);
  }, []);
  return <></>
}

const App = () => {
  useEffect(() => {
    // Initialize global error handling
    initializeErrorHandling();
  }, []);

  return (
    <Provider store={store}>
      <StripeProvider publishableKey="pk_live_51RyBE0K5mbr24FwWiTGT1QFKJ4B6Kr2RDG3wMuKZAfb3LbXPcysDw5TdVaosjev8cyDFBWuaNxxk8FearKNumWW300sd1tUmV3">
        <PersistGate loading={null} persistor={persistor}>
          <StatusBar
            backgroundColor={'transparent'}
            translucent={true}
          />
          <FetchData />
          <AppNavigator />
        </PersistGate>
      </StripeProvider>
    </Provider>
  );
};

export default App;


