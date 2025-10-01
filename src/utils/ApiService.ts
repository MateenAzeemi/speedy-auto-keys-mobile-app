import axios from "axios";
import { Alert } from "react-native";
import { API } from "../constants/constants";
import { useAppSelector } from "../redux/hooks";

const ApiService = {
    Signup: async (userData: any) => {
        try {
            console.log("User data for signup:", userData);
            const response = await axios.post(API.BASE_URL2 + API.ENDPOINTS.SIGN_UP, userData);
            console.log("Response from signup:", response?.data);
            if (response?.data?.success) {
                return response?.data;
            } else {
                Alert.alert("Error", "Signup failed. Please try again.");
            }
        } catch (error: any) {
            Alert.alert("Error", error.response?.data?.message || "An error occurred during signup. Please try again.");
        }
        return null;
    },

    Login: async (userData: any) => {
        try {
            console.log("User data for login:", userData);
            const response = await axios.post(API.BASE_URL2 + API.ENDPOINTS.LOGIN, userData);
            console.log("Response from login:", response?.data);
            if (response?.data?.success) {
                console.log(response?.data);
                return response?.data;
            } else {
                Alert.alert("Error", "Login failed. Please try again.");
            }
        } catch (error: any) {
            console.log("Error: ", error.response?.status, error.response?.data);
            return error.response?.status;
        }
        return null;
    },

    // New method to check profile completeness
    checkProfileCompleteness: async (email: string, role: string) => {
        try {
            const response = await axios.post(API.BASE_URL2 + API.ENDPOINTS.CHECK_PROFILE, {
                email,
                role,
            });
            console.log("Profile check response:", response?.data);
            if (response?.data?.success) {
                return {
                    isComplete: response?.data?.isComplete,
                    profile: response?.data?.profile,
                };
            }
        } catch (error) {
            console.log("Error checking profile:", error);
            return { isComplete: false, profile: null };
        }
        return { isComplete: false, profile: null };
    },


    // New method to save profile data
    saveProfile: async (profileData: any) => {
        try {
            console.log("Profile data for saving:", profileData);
            const response = await axios.post(API.BASE_URL2 + API.ENDPOINTS.PROFILE, profileData);
            console.log("Response from save profile:", response?.data);
            if (response?.data?.success) {
                return response?.data;
            } else {
                Alert.alert("Error", response?.data?.message || "Failed to save profile. Please try again.");
            }
        } catch (error: any) {
            console.log("Error saving profile:", error);
            Alert.alert("Error", error.response?.data?.message || "An error occurred while saving profile. Please try again.");
        }
        return null;
    },

    UpdateProfile: async (profileData: any, token: string) => {
        try {
            console.log("Profile data for update:", profileData);
            console.log("Token for update:", token);
            const response = await axios.post(API.BASE_URL2 + API.ENDPOINTS.UPDATE_PROFILE, profileData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            console.log("Response from update profile:", response?.data);
            return response?.data;
        } catch (error: any) {
            console.log("Error updating profile:", error);
            throw error;
        }
    },

    DeleteAccount: async (token: string) => {
        try {
            const response = await axios.delete(API.BASE_URL2 + API.ENDPOINTS.DELETE_CUSTOMER, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            console.log("Response from delete account:", response?.data);
            return response?.data;
        } catch (error: any) {
            // More comprehensive error logging
            if (axios.isAxiosError(error)) {
                console.error("Axios Error Details:", {
                    message: error.message,
                    code: error.code,
                    status: error.response?.status,
                    data: error.response?.data
                });
            } else {
                console.error("Unexpected Error:", error);
            }

            // Fallback error message
            const errorMessage = error.response?.data?.message || 
                                 error.message || 
                                 "An unexpected error occurred while deleting your account.";

            Alert.alert("Error", errorMessage);
            throw error;
        }
    },

    GetAddress: async (addressData: any, token: string) => {
        try {
            console.log("Address data for fetch:", addressData);
            console.log("Token for fetch:", token);
            const response = await axios.post(API.BASE_URL2 + API.ENDPOINTS.GET_ADDRESS, addressData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            console.log("Response from get address:", response?.data);
            return response?.data;
        } catch (error: any) {
            console.log("Error getting address:", error);
            throw error;
        }
    },

    UpdateAddress: async (addressData: any, token: string) => {
        try {
            console.log("Address data for update:", addressData);
            console.log("Token for update:", token);
            const response = await axios.post(API.BASE_URL2 + API.ENDPOINTS.UPDATE_ADDRESS, addressData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            console.log("Response from update address:", response?.data);
            return response?.data;
        } catch (error: any) {
            console.log("Error updating address:", error);
            throw error;
        }
    }
};

export default ApiService;