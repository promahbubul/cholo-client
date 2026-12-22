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

export type BookingStatus = "pending" | "paid" | "approved" | "completed" | "cancelled";

type PersonSummary = { _id: string; name: string; email: string; photo: string };

export type Booking = {
  _id: string;
  // null when the vehicle was deleted later
  vehicle: Pick<Vehicle, "_id" | "title" | "type" | "images" | "location"> | null;
  customer: PersonSummary | string;
  owner: PersonSummary | string;
  startDate: string; // ISO date from the API, e.g. "2027-01-05T00:00:00.000Z"
  endDate: string;
  totalDays: number;
  pricePerDay: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
};

export type PaymentStatus = "initiated" | "success" | "failed" | "cancelled";

export type Payment = {
  _id: string;
  booking: {
    _id: string;
    startDate: string;
    endDate: string;
    totalDays: number;
    status: BookingStatus;
    vehicle: { _id: string; title: string } | null;
  } | null;
  customer: PersonSummary | string;
  amount: number;
  currency: string;
  tranId: string;
  status: PaymentStatus;
  cardType?: string;
  paidAt?: string;
  note: string;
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
