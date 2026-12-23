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
  // The split saved when the booking was made (the rate never changes afterwards)
  commissionPercent: number;
  commissionAmount: number;
  ownerEarning: number;
  status: BookingStatus;
  completedAt?: string;
  createdAt: string;
  // Only on a cancelled booking that had been paid
  refund?: BookingRefund;
};

// "none": no refund. "processing": sent to SSLCommerz, on its way.
// "refunded": the money is back. "failed": SSLCommerz refused it; the admin retries.
export type RefundStatus = "none" | "processing" | "refunded" | "failed";

export type BookingRefund = {
  status: Exclude<RefundStatus, "none">;
  paid: number; // what the customer paid
  amount: number; // what goes back
  charge: number; // what Cholo keeps (2% when the customer cancels)
  refundedAt?: string;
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
  refundStatus?: RefundStatus; // missing on payments made before refunds existed
  refundAmount?: number;
  refundCharge?: number;
  refundError?: string;
  refundedAt?: string;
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

// ---- Admin and dashboard stats ----

// A row in the admin's Users table
export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  photo: string;
  role: Role;
  isBlocked: boolean;
  provider: "local" | "google";
  createdAt: string;
};

export type StatusCounts = Record<BookingStatus, number>;
// One bar of a chart: "2026-12" and the money of that month
export type MonthlyTotal = { month: string; total: number };

export type CustomerStats = {
  totalBookings: number;
  upcomingBookings: number;
  totalSpent: number;
  bookingsByStatus: StatusCounts;
};

export type OwnerStats = {
  totalVehicles: number;
  availableVehicles: number;
  totalBookings: number;
  pendingApprovals: number;
  totalEarnings: number; // after commission, completed bookings only
  availableBalance: number; // can be withdrawn now
  upcomingEarnings: number; // paid or approved, not completed yet
  bookingsByStatus: StatusCounts;
  monthlyEarnings: MonthlyTotal[];
};

export type AdminStats = {
  totalUsers: number;
  blockedUsers: number;
  usersByRole: Record<Role, number>;
  totalVehicles: number;
  vehiclesByType: Record<VehicleType, number>;
  totalBookings: number;
  bookingsByStatus: StatusCounts;
  totalRevenue: number;
  successfulPayments: number;
  totalRefunded: number; // money sent back to customers
  refundCharges: number; // 2% fees kept when customers cancel
  refunds: { processing: number; failed: number };
  monthlyRevenue: MonthlyTotal[];
  commissionPercent: number;
  totalCommission: number; // the company's own income
  ownersPayable: number; // held for owners, not sent yet
  pendingWithdrawals: { count: number; amount: number };
};

// ---- Owner earnings and withdrawals ----

export type WithdrawMethod = "bkash" | "nagad" | "bank";
export type WithdrawalStatus = "pending" | "completed" | "rejected";

export type Withdrawal = {
  _id: string;
  owner: PersonSummary | string; // populated in lists
  amount: number;
  method: WithdrawMethod;
  accountName: string;
  accountNumber: string;
  bankName?: string;
  status: WithdrawalStatus;
  adminNote: string;
  processedAt?: string;
  createdAt: string;
};

// GET /api/withdrawals/balance
export type OwnerBalance = {
  earned: number;
  commissionPaid: number;
  withdrawn: number;
  pending: number;
  available: number;
  commissionPercent: number; // today's rate, for new bookings
};

// A message sent from the Contact page (admin only)
export type ContactMessage = {
  _id: string;
  name: string;
  email: string;
  subject: "booking" | "payment" | "owner" | "other";
  message: string;
  isRead: boolean;
  createdAt: string;
};
