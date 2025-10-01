import { CartItem } from '../../types/cart';

export interface Product {
  id: string | number;
  name: string;
  price: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: string;
  programming_type: {
    name: string;
  };
  image?: string;
  description?: string;
}

export interface ShippingOption {
  id: number;
  type: string;
  days: number;
  cost: number;
}

export interface Locksmith {
  id: number;
  business_name: string;
  business_phone: string;
  contact_name: string;
  rating: string;
  user_id: string;
  availability_schedule: Array<{
    day: string;
    start: string;
    end: string;
  }>;
  pricing_config: {
    default_flat_charge: string;
    akl_upcharge: string;
    exceptions?: Array<{
      make?: string;
      price: string;
      exclude?: string;
    }>;
  };
}

export interface AppointmentSchedulingScreenProps {
  route: {
    params: {
      item: CartItem;
      product: Product;
      hasWorkingKey: boolean;
    };
  };
}

// Shipping options
export const shippingOptions = [
    { type: 'Overnight', days: 1, cost: 39 },
    { type: '2nd-day Air', days: 2, cost: 25 },
    { type: 'Standard', days: 3, cost: 15 },
];
export interface AsyncStorageStatic {
  // existing method signatures

  /**
   * Saves order details to AsyncStorage.
   */
  setOrderDetails(
    orderDetails: any,
    callback?: (error: any) => void
  ): Promise<void>;

  /**
   * Fetches an item for a `key` and invokes a callback upon completion.
   */
  getItem(
    key: string,
    callback?: (error?: Error | null, result?: string | null) => void
  ): Promise<string | null>;
}