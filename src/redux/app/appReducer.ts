import { PayloadAction } from "@reduxjs/toolkit";
import { setUserType, setTokenType, setProfileDataType, logoutType, setUserLocationType, setShippingAddressType, setGuestZipcodeType } from "./appAction";

type LocationData = {
    address: object[];
}

type ShippingAddressData = {
    address: object;
}

interface AppState {
    user: Record<string, any> | null;
    token: { token: string | null } | null;
    profileData: any | null;
    selectedProfile: any | null;
    googleCalendarToken: string | null;
    cart: Array<any>;
    userLocation: LocationData;
    shippingAddress: ShippingAddressData;
    guestZipcode?: string | null;
}

export const initialState: AppState = {
    user: null,
    token: { token: null },
    profileData: null,
    selectedProfile: null,
    googleCalendarToken: null,
    cart: [],
    userLocation: {
        address: []
    },
    shippingAddress: {
        address: {}
    },
    guestZipcode: null
};

const appReducer = (state = initialState, action: PayloadAction<any>) => {
    switch (action.type) {
        case setUserType:
            return {
                ...state,
                user: action.payload,
            };
        case setTokenType:
            return {
                ...state,
                token: action.payload,
            };
        case setProfileDataType:
            return {
                ...state,
                profileData: action.payload,
            };
        case setUserLocationType:
            return {
                ...state,
                userLocation: action.payload,
            };
        case setShippingAddressType:
            return {
                ...state,
                shippingAddress: action.payload,
            };
        case setGuestZipcodeType:
            return {
                ...state,
                guestZipcode: action.payload,
            };
        case logoutType:
            return initialState;
        default:
            return state;
    }
};

export default appReducer;
