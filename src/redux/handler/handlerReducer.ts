import { PayloadAction } from "@reduxjs/toolkit";
import { ACTIONS } from "../../constants/constants";
import { setAllProductMakesType, setAllProductModelsType, setAllProductYearsType, setAppConstantsType, setIsLoginModalVisibleType, setProductType } from "./handlerAction";

type PagesData = {
  currentPage: number;
  totalPages: number;
  items: object[];
}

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

interface HandlerState {
  devicesInfo: DeviceInfoState;
  error?: ErrorState | null;
  products: PagesData;
  allProductMakes: PagesData;
  allProductModels: PagesData;
  allProductYears: PagesData;
  isLoginModalVisible: boolean;
  appConstants: object;
}

export const initialState: HandlerState = {
  devicesInfo: {
    id: "",
    name: "",
    type: "",
    token: "",
    isEmulator: false,
    manufacturer: "",
    appVersion: "",
    brand: "",
  },
  error: null,
  products: {
    currentPage: 0,
    totalPages: 0,
    items: [],
  },
  allProductMakes: {
    currentPage: 0,
    totalPages: 0,
    items: [],
  },
  allProductModels: {
    currentPage: 0,
    totalPages: 0,
    items: [],
  },
  allProductYears: {
    currentPage: 0,
    totalPages: 0,
    items: [],
  },
  isLoginModalVisible: false,
  appConstants: {},
};

const handlerReducer = (state = initialState, action: PayloadAction<any>) => {
  switch (action.type) {
    case ACTIONS.HANDLER.GET_DEVICES_INFO:
      return {
        ...state,
        devicesInfo: action.payload,
        error: null,
      };

    case ACTIONS.HANDLER.DEVICE_INFO_ERROR:
      return {
        ...state,
        error: action.payload,
      };
    case setProductType:
      return {
        ...state,
        products: action.payload,
      };
    case setAllProductMakesType:
      return {
        ...state,
        allProductMakes: action.payload,
      };
    case setAllProductModelsType:
      return {
        ...state,
        allProductModels: action.payload,
      };
    case setAllProductYearsType:
      return {
        ...state,
        allProductYears: action.payload,
      };
    case setIsLoginModalVisibleType:
      return {
        ...state,
        isLoginModalVisible: action.payload,
      };
    case setAppConstantsType:
      return {
        ...state,
        appConstants: action.payload,
      };
    default:
      return state;
  }
};

export default handlerReducer;
