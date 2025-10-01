import { ACTIONS } from "../../constants/constants";
export const setProductType = ACTIONS.HANDLER.SET_PRODUCTS;
export const setAllProductMakesType = ACTIONS.HANDLER.SET_ALL_PRODUCT_MAKES;
export const setAllProductModelsType = ACTIONS.HANDLER.SET_ALL_PRODUCT_MODELS;
export const setAllProductYearsType = ACTIONS.HANDLER.SET_ALL_PRODUCT_YEARS;
export const setIsLoginModalVisibleType = ACTIONS.HANDLER.IS_LOGIN_MODAL_VISIBLE;
export const setAppConstantsType = ACTIONS.HANDLER.SET_APP_CONSTANTS;

interface DeviceInfoState {
  id: string;
  name: string;
  type: string;
  token: string;
  isEmulator: boolean;
  manufacturer: string;
  appVersion: string;
  brand?: string;
}

interface ErrorState {
  message: string;
  code: string;
  timestamp: string;
}

export const getDevicesInfo = (data: DeviceInfoState) => ({
  type: ACTIONS.HANDLER.GET_DEVICES_INFO,
  payload: data,
});

export const deviceInfoError = (error: ErrorState) => ({
  type: ACTIONS.HANDLER.DEVICE_INFO_ERROR,
  payload: error,
});

export const setProducts = (data: object): { type: string; payload: object } => ({
  type: setProductType,
  payload: data,
});

export const setAllProductMakes = (makes: object): { type: string; payload: object } => ({
  type: setAllProductMakesType,
  payload: makes,
});

export const setAllProductModels = (models: object): { type: string; payload: object } => ({
  type: setAllProductMakesType,
  payload: models,
});

export const setAppConstants = (constants: object): { type: string; payload: object } => ({
  type: setAppConstantsType,
  payload: constants,
});

export const setIsLoginModalVisible = (isVisible: boolean): { type: string; payload: boolean } => ({
  type: setIsLoginModalVisibleType,
  payload: isVisible,
});

export const setAllProductYears = (years: object): { type: string; payload: object } => ({
  type: setAllProductYearsType,
  payload: years,
});