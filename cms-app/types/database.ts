// Enums matching SQL ENUM types
export type UserRole = 'dispatcher' | 'driver' | 'customer';

export type OrderStatus = 
  | 'pending' 
  | 'assigned' 
  | 'in_transit' 
  | 'delivered' 
  | 'cancelled';

export type DeliveryStatus = 
  | 'assigned' 
  | 'accepted' 
  | 'en_route_pickup' 
  | 'picked_up' 
  | 'en_route_dropoff' 
  | 'completed' 
  | 'failed';

// Database Entity Interfaces
export interface User {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;

//   EXTRA
  created_at: string;
}

export interface Order {
  id: string;
  customer_id: string;
  pickup_address: string;
  dropoff_address: string;
  status: OrderStatus;

//   EXTRA    
  package_details: string | null;
  created_at: string;
}

export interface Delivery {
  id: string;
  order_id: string;
  driver_id: string | null;
  status: DeliveryStatus;
  assigned_at: string;
  completed_at: string | null;
}

export interface ProofOfDelivery {
  id: string;
  delivery_id: string;
  photo_url: string | null;
  signature_url: string | null;

//   EXTRA
  captured_at: string;
}