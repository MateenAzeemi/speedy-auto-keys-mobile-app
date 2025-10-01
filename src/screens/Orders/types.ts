export interface Product {
    id: number;
    name: string;
    title: string;
    vehicle_make: string;
    vehicle_model: string;
    vehicle_year: string;
    programming_type: number;
    price: string;
    description: string;
    programming_notes: string | null;
    image: string;
    created_at: string;
    updated_at: string;
}

export interface Locksmith {
    id: number;
    user_id: number;
    contact_name: string;
    business_name: string;
    business_address: string;
    business_phone: string;
    years_in_business: number;
    service_area: string;
    service_radius: number;
    is_local: boolean;
    website_url: string | null;
    standard_travel_charge: string;
    extended_travel_charge: string;
    max_standard_distance: number;
    availability_schedule: string;
    rating: string;
}

export interface Order {
    id: number;
    created_at: string;
    updated_at: string;
    status: 'confirmed' | 'pending' | 'shipped' | 'delivered' | 'cancelled';
    total_price: string;
    service_charge: string;
    quantity: number;
    user_id: number;
    product_id: number;
    product: {
        id: number;
        name: string;
        title: string;
        vehicle_make: string;
        vehicle_model: string;
        vehicle_year: string;
        price: string;
        image: string;
        description?: string;
        programming_type?: number;
        programming_notes?: string | null;
    };
    locksmith?: {
        id: number;
        business_name: string;
        contact_name: string;
        business_address: string;
        business_phone: string;
    } | null;
    appointment?: {
        id: number;
        appointment_date: string;
        appointment_time: string;
        status: string;
        location: string;
    } | null;
    shipping?: {
        tracking_number?: string;
        shipping_date?: string;
        estimated_delivery_date?: string;
        shipping_method?: string;
    };
    shipping_details?: {
        delivery_address: {
            street: string;
            city: string;
            state: string;
            zipCode: string;
        };
        shipping_option: {
            name: string;
            type: string;
        };
        shipping_date: string;
    } | null;
} 