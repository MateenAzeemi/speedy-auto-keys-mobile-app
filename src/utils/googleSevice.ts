import {
    GoogleSignin,
    statusCodes
} from '@react-native-google-signin/google-signin';
import { Platform } from 'react-native';
import ApiService from './ApiService';

const GoogleAuthService = {
    signInWithGoogle: async () => {
        try {
            console.log("Starting Google Sign-In process...");
            await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
            console.log("Play Services check passed");
            await GoogleSignin.signOut();
            console.log("Previous sign-out completed");
            const userInfo = await GoogleSignin.signIn();
            console.log("Google Login Success", userInfo);
            const role = "user"; 
            let apiResponse = await ApiService.Login({
                email: userInfo.data?.user.email,
                password: userInfo.data?.user.id.substring(0, 12),
                role: role,
            });

            if (apiResponse === 401) {
                console.log("Signing up");
                apiResponse = await ApiService.Signup({
                    name: userInfo.data?.user.name,
                    email: userInfo.data?.user.email,
                    image: userInfo?.data?.user?.photo,
                    password: userInfo.data?.user.id.substring(0, 12),
                    role: role,
                });
            }

            return apiResponse;

        } catch (error: any) {
            console.log("Google Sign-In Error Details:", {
                code: error.code,
                message: error.message,
                stack: error.stack,
                platform: Platform.OS
            });
            
            if (error.code) {
                switch (error.code) {
                    case statusCodes.SIGN_IN_CANCELLED:
                        console.log("Google Signin was cancelled");
                        break;
                    case statusCodes.IN_PROGRESS:
                        console.log("Signin in progress");
                        break;
                    case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
                        console.log("Play services not available or outdated");
                        break;
                    case statusCodes.SIGN_IN_REQUIRED:
                        console.log("Sign in required");
                        break;
                    default:
                        console.log("Google Signin Error", error.code, error.message);
                        break;
                }
            } else {
                console.log("An unknown error occurred", error);
            }

            return { success: false, error };
        }
    },

    getCurrentUser: async () => {
        try {
            return await GoogleSignin.getCurrentUser();
        } catch (error) {
            // console.error('Error getting current user:', error);
            return null;
        }
    },

    signOut: async () => {
        try {
            await GoogleSignin.signOut();
            return true;
        } catch (error) {
            // console.error('Google Sign-Out Error:', error);
            return false;
        }
    },
};

export default GoogleAuthService;