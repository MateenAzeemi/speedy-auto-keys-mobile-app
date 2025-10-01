export interface ProgrammingType {
  id: number;
  name: string;
  procedure: string;
  locksmith_available: string;
  not_available_notes: string;
  image: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  title: string | null;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: string;
  programming_type: ProgrammingType;
  price: string;
  description: string;
  programming_notes: string | null;
  image: string | null;
  created_at: string;
  updated_at: string;
} 