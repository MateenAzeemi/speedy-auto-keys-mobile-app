import { ACTIONS } from "../../constants/constants";

// Action Types
export const setUserType = ACTIONS.APP.SET_USER;
export const setTokenType = ACTIONS.APP.SET_TOKEN;
export const setProfileDataType = ACTIONS.APP.SET_PROFILE_DATA;
export const logoutType = ACTIONS.APP.LOGOUT;
export const setCartItemType = ACTIONS.APP.ADD_TO_CART;
export const setUserLocationType = ACTIONS.APP.SET_USER_LOCATION;
export const setShippingAddressType = ACTIONS.APP.SET_SHIPPING_ADDRESS;
export const setGuestZipcodeType = ACTIONS.APP.SET_GUEST_ZIPCODE;

// Action Creators
const setUser = (data: Record<string, any>): { type: string; payload: Record<string, any> } => ({
    type: setUserType,
    payload: data,
});

const setToken = (tokenData: { token: string }): { type: string; payload: { token: string } } => ({
    type: setTokenType,
    payload: tokenData,
});

const setProfileData = (data: any): { type: string; payload: any } => ({
    type: setProfileDataType,
    payload: data,
});

const setCartItem = (item: any): { type: string; payload: any } => ({
  type: ACTIONS.APP.ADD_TO_CART,
  payload: item,
});
  
const setUserLocation = (location: object): { type: string; payload: object } => ({
  type: setUserLocationType,
  payload: location,
});

const setShippingAddress = (shippingAddress: object): { type: string; payload: object } => ({
  type: setShippingAddressType,
  payload: shippingAddress,
});

const setGuestZipcode = (zipcode: string): { type: string; payload: string } => ({
  type: setGuestZipcodeType,
  payload: zipcode,
});

const logout = () => ({
    type: logoutType,
});


export { setUser, setToken, setProfileData, setCartItem, setUserLocation, setShippingAddress, setGuestZipcode, logout };
