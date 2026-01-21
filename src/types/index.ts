// User types
export type UserRole = "customer" | "owner" | "admin";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  isActive: boolean;
  createdAt: string;
}

// Property types
export type PropertyType = "apartment" | "house" | "villa" | "condo" | "cabin";
export type PropertyStatus = "pending" | "approved" | "rejected";
export type Amenity =
  | "wifi"
  | "parking"
  | "pool"
  | "gym"
  | "ac"
  | "heating"
  | "kitchen"
  | "tv"
  | "washer"
  | "dryer";

export interface PropertyLocation {
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
}

export interface PropertyAvailability {
  startDate: string;
  endDate: string;
}

export interface Property {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  propertyType: PropertyType;
  location: PropertyLocation;
  pricePerNight: number;
  capacity: number;
  bedrooms: number;
  bathrooms: number;
  amenities: Amenity[];
  images: string[];
  availability: PropertyAvailability;
  isActive: boolean;
  status: PropertyStatus;
  createdAt: string;
  updatedAt: string;
}

// Booking types
export type BookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "rejected"
  | "completed";

export interface Booking {
  id: string;
  propertyId: string;
  customerId: string;
  ownerId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

// Search & Filter types
export interface SearchFilters {
  location?: string;
  checkIn?: string;
  checkOut?: string;
  minPrice?: number;
  maxPrice?: number;
  guests?: number;
  amenities?: Amenity[];
  propertyType?: PropertyType;
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  name: string;
  email: string;
  password: string;
  role: "customer" | "owner";
  phone?: string;
}

export interface PropertyForm {
  title: string;
  description: string;
  propertyType: PropertyType;
  location: PropertyLocation;
  pricePerNight: number;
  capacity: number;
  bedrooms: number;
  bathrooms: number;
  amenities: Amenity[];
  images: string[];
  availability: PropertyAvailability;
}

export interface CreatePropertyData extends PropertyForm {
  ownerId: string;
}

export interface CreateBookingData {
  propertyId: string;
  customerId: string;
  ownerId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}
