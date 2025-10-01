export interface ShippingOption {
  id: number;
  type: string;
  days: number;
  cost: number;
  estimated_delivery?: string;
  shipping_date?: string;
}

export interface ProgrammingType {
  name: 'OBP1' | 'OBP2' | 'OBDII';
  procedure?: string;
}

export interface Product {
  id: number;
  name: string;
  image?: string | null;
  price: string;
  programming_type: ProgrammingType;
  title?: string | null;
  description?: string | null;
  programming_notes?: string | null;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: string;
  updated_at?: string;
  hasWorkingKey?: boolean;
}

export interface ShippingDetails {
  shipping_option: ShippingOption;
  delivery_address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  estimated_delivery_date: string;
}

export interface AppointmentDetails {
  appointment_date: string;
  appointment_time: string;
  service_location: string;
  notes: string;
  locksmith_id: number;
  service_fee: number;
}

export interface CartItem {
  product: Product;
  product_id: number;
  quantity: number;
  hasWorkingKey: boolean;
  locksmith_id: number | null;
  total_price: number;
  service_charge: number;
  shipping_details?: ShippingDetails;
  appointment?: AppointmentDetails;
}

export interface LocksmithDetails {
  id: number;
  business_name: string;
  business_phone: string;
  contact_name: string;
  rating: string;
  user_id: string;
  pricing_config: {
    akl_upcharge: string;
    default_flat_charge: string;
    exceptions?: Array<{
      make?: string;
      price: string;
      exclude?: string;
    }>;
  };
}

export interface OrderDetails {
  item: CartItem;
  shipping_details: ShippingDetails;
  locksmith: LocksmithDetails;
  appointment_details?: {
    date: string;
    time: string;
    service_location: string;
    service_fee: number;
    locksmith: {
      business_name: string;
      business_phone: string;
      contact_name: string;
      rating: string;
      user_id: string;
    };
  };
  isRescheduling?: boolean;
}
