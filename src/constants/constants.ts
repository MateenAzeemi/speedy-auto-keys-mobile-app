import { Platform } from "react-native";

const API = {
  BASE_URL2: "https://speedyautokeys.com/api",
  BASE_URL: "https://speedyautokeys.com/storage",
  TIMEOUT: 5000,
  ENDPOINTS: {
    PRODUCTS: '/products',
    MAKES: '/makes',
    MODELS: '/models',
    YEARS: '/years',
    ORDERHISTORY: '/order-history',
    CRAETE_PAYMENT_INTENT: '/create-payment-intent',
    APPOINTMENTS: '/appointments',
    PARTS_VERIFICATION: '/parts-verification',
    ADD_TO_CART: '/add-to-cart',
    SIGN_UP: '/signup',
    LOGIN: '/login',
    PROFILE: '/profile',
    CHECK_PROFILE: '/check-profile',
    ORDER_CREATE: "/order-create",
    UPDATE_PROFILE: "/update-profile",
    DELETE_CUSTOMER: "/delete-customer",
    GET_APP_CONSTANTS: "/get-constant-data",
    GET_ADDRESS: "/check-profile",
    UPDATE_ADDRESS: "/update_address",
  },
};

const SCREENS = {
  SPLASH: "Splash",
  ONBOARDING: "Onboarding",
  LOGIN: "Login",
  SIGNUP: "Signup",
  GUESTUSER: "GuestUser",
  MAKESELECTIONSCREEN: 'MakeSelection',
  MODELSELECTIONSCREEN: "ModelSelection",
  YEARSELECTIONSCREEN: "YearSelection",
  HOME: "Home",
  PARTSVERIFICATIONFORMSCREEN: "PartsVerificationForm",
  PRODUCTDETAIL: "ProductDetail",
  APPOINTMENTSCHEDULING: "AppointmentScheduling",
  FINALIZEORDER: "FinalizeOrder",
  CARTSCREEN: "Cart",
  CHECKOUT: "Checkout",
  BOTTOMTAB: "BottomTab",
  PROFILE: "Profile",
  CREATEPROFILE: "CreateProfile",
  ONBOARDINGLOCATION: "OnboardingLocation",
  LOCATIONSELECTIONSCREEN: "LocationSelection",
  ADDRESSINPUTSCREEN: "AddressInput",
  ADDRESS_MANAGEMENT: "AddressManagement",
  ORDERS: "Orders",
  STACKNAVIGATOR: "StackNavigator",
  TEMP: "temporay",
  UPDATE_PHONE: "UpdatePhone",
  TERMSCONDITIONS: "TermsConditions",
  PRIVACY_POLICY: "PrivacyPolicy",
};

const THEME = {
  TRANSPARENT: "transparent",
  PRIMARY: "#CD8E33",
  PRIMARY_LIGHT: "#F5E17F",
  PRIMARY_DARK: "#B25D1F",

  SECONDARY: "#FFC200",
  SECONDARY_LIGHT: "#FFFD8D",
  SECONDARY_DARK: "#D4A511",

  WHITE: "#FFFFFF",
  BLACK: "#000000",

  ERROR: "#B22222",
};

const COLORS = {
  TRANSPARENT: THEME.TRANSPARENT,
  BLACK: THEME.BLACK,
  SKELETON_GRAY: '#E0E0E0',
  PRIMARY: {
    MAIN: THEME.PRIMARY,
    LIGHT: THEME.PRIMARY_LIGHT,
    DARK: THEME.PRIMARY_DARK,
  },

  SECONDARY: {
    MAIN: THEME.SECONDARY,
    LIGHT: THEME.SECONDARY_LIGHT,
    DARK: THEME.SECONDARY_DARK,
  },

  BACKGROUND: {
    PRIMARY: THEME.PRIMARY,
    SECONDARY: THEME.SECONDARY_LIGHT,
    WHITE: THEME.WHITE,
    BLACK: THEME.BLACK,
    TRANSPARENT: THEME.TRANSPARENT,
  },

  TEXT: {
    PRIMARY: THEME.PRIMARY_DARK,
    SECONDARY: THEME.SECONDARY_DARK,
    ON_PRIMARY: THEME.WHITE,
    ON_SECONDARY: THEME.BLACK,
    ERROR: THEME.ERROR,
  },

  BUTTON: {
    PRIMARY: THEME.PRIMARY,
    PRIMARY_HOVER: THEME.PRIMARY_DARK,
    SECONDARY: THEME.SECONDARY,
    SECONDARY_HOVER: THEME.SECONDARY_DARK,
    TEXT: THEME.WHITE,
  },

  INPUT: {
    TEXT: THEME.PRIMARY_DARK,
    BACKGROUND: THEME.PRIMARY_LIGHT,
    BORDER: THEME.PRIMARY,
    PLACEHOLDER: `${THEME.PRIMARY_DARK}99`,
  },

  GRADIENTS: {
    GOLDEN: [THEME.SECONDARY_DARK, THEME.SECONDARY_LIGHT, THEME.SECONDARY],
  },
};


const COMMON_DATA = {
  ENGLISH_LANG: 'english' as const,
  DEVICE_TYPE: Platform.OS.toUpperCase() as 'IOS' | 'ANDROID' | 'WEB',
  PAGGING_COUNT: 10,

};

const CONFIG = {
  APP_TITLE: "SpeedyAutoKeys",
  APP_NAME: "SpeedyAutoKeys",
  VERSION: "1.0",
  SUPPORT_EMAIL: "support@speedyautokeys.com",
  DEBUG_MODE: __DEV__,
  PRIVACY_POLICY_URL: "https://pawleysislandlocksmith.com/privacy-policy",
  TERMS_CONDITIONS_URL: "https://pawleysislandlocksmith.com/terms-and-conditions",
  CUSTOMER_SUPPORT:"customerservice@speedyautokeys.com"
};

const ACTIONS = {
  APP: {
    SET_USER: 'APP/USER_DATA',
    SET_TOKEN: 'SET_AUTH_TOKEN',
    SET_PROFILE_DATA: 'SET_PROFILE_DATA',
    SET_USER_LOCATION: "SET_USER_LOCATION",
    SET_SHIPPING_ADDRESS: "SET_SHIPPING_ADDRESS",
    SET_GUEST_ZIPCODE: "SET_GUEST_ZIPCODE",
    ADD_TO_CART: "ADD_TO_CART",
    LOGOUT: "LOGOUT",
  },
  HANDLER: {
    SET_PRODUCTS: "SET_PRODUCTS",
    SET_ALL_PRODUCT_MAKES: "SET_ALL_PRODUCT_MAKES",
    SET_ALL_PRODUCT_MODELS: "SET_ALL_PRODUCT_MODELS",
    SET_ALL_PRODUCT_YEARS: "SET_ALL_PRODUCT_YEARS",
    IS_LOGIN_MODAL_VISIBLE: "IS_LOGIN_MODAL_VISIBLE",
    SET_APP_CONSTANTS: "SET_APP_CONSTANTS",
    GET_DEVICES_INFO: "GET_DEVICES_INFO",
    DEVICE_INFO_ERROR: "DEVICE_INFO_ERROR",
  },
}

const FONTS = {
  REGULAR: 'Bauhaus 93',
  BOLD: 'Bauhaus 93',
  REGULAR2: Platform.OS === 'ios' ? 'SpaceGrotesk-Regular' : 'SpaceGroteskRegular',
  BOLD2: Platform.OS === 'ios' ? 'SpaceGrotesk-Bold' : 'SpaceGroteskBold',
}

export { API, SCREENS, COLORS, FONTS, COMMON_DATA, CONFIG, ACTIONS, THEME }