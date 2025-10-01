import { CartItem } from "../../types/cart";

export interface Locksmith {
    user_id: string;
    name: string;
    business_name: string;
    availability_schedule?: string;
}
export interface Address {
    house_number?: string;
    town?: string;
    city?: string;
}
export interface AsyncStorageStatic {
  // other AsyncStorage methods...

  /**
   * Save a new CartItem to AsyncStorage
   */
  saveOrderDetails?: (
    newOrderDetails: CartItem,
    callback?: (error: any) => void
  ) => Promise<void>;
}