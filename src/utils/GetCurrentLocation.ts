import Geolocation from "@react-native-community/geolocation";
import { Alert, Linking, PermissionsAndroid, Platform } from "react-native";
import { AppDispatch } from "../redux/store";

// Request location permission
const requestLocationPermission = async () => {
    try {
        if (Platform.OS === 'android') {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
            );
            if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                return true;
            } else {
                Alert.alert(
                    'Permission Denied',
                    'Location permission is required',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        {
                            text: 'Open Settings',
                            onPress: () => Linking.openSettings()
                        }
                    ]
                );
                return false;
            }
        } else {
            // iOS permission is handled automatically
            return true;
        }
    } catch (err) {
        console.warn('Permission error:', err);
        return false;
    }
};

// Fetch city name from coordinates
const fetchCityName = async (latitude: number, longitude: number) => {
    try {
        console.log({ latitude, longitude });

        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=en`,
            {
                headers: {
                    'User-Agent': 'MyReactNativeApp/1.0 (support@myapp.com)'
                }
            }
        );
        const data = await response.json();
        console.log(data);

        return data;
    } catch (error) {
        console.error('Error fetching city name:', error);
        return null;
    }
};

// Promisify getCurrentPosition
const getCurrentPosition = (): Promise<any> =>
    new Promise((resolve, reject) => {
        Geolocation.getCurrentPosition(
            position => resolve(position),
            error => reject(error),
            {
                timeout: 15000,
                // enableHighAccuracy: true,
                // maximumAge: 10000
            }
        );
    });

// Main function to get location and fetch city name
const getLocation = async (dispatch: AppDispatch) => {
    try {
        const hasPermission = await requestLocationPermission();
        if (!hasPermission) return false;
        const position = await getCurrentPosition();
        const { latitude, longitude } = position.coords;
        const data = await fetchCityName(latitude, longitude);
        return data;
    } catch (error: any) {
        Alert.alert(
            'Error',
            error?.message || 'An unexpected error occurred',
            [{ text: 'OK' }]
        );
        return null;
    }
};

export { requestLocationPermission, fetchCityName, getLocation };
