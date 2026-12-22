// Shapes of the data the Express API sends back

export type Role = "customer" | "owner" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  photo: string;
  role: Role;
};

export type VehicleType = "car" | "bike";
export type Transmission = "manual" | "automatic";
export type FuelType = "petrol" | "diesel" | "octane" | "cng" | "electric" | "hybrid";

export type Vehicle = {
  _id: string;
  owner: { _id: string; name: string; photo: string } | string; // populated on public pages
  title: string;
  type: VehicleType;
  brand: string;
  model: string;
  year: number;
  pricePerDay: number;
  location: string;
  seats: number;
  transmission: Transmission;
  fuelType: FuelType;
  images: string[];
  description: string;
  isAvailable: boolean;
  createdAt: string;
};

// Days a vehicle is taken, as "YYYY-MM-DD" (both days included)
export type DateRange = { startDate: string; endDate: string };

export type PageMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

// Every response from our server looks like this
export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
  meta?: PageMeta;
};
