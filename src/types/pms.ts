export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'CLEANING' | 'OUT_OF_ORDER';
export type CleanStatus = 'CLEAN' | 'DIRTY';

export type ReservationStatus = 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED' | 'NO_SHOW';
export type StayStatus = 'ACTIVE' | 'CHECKED_OUT';
export type InvoiceStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED';
export type PaymentMethod = 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'UPI_ONLINE' | 'BANK_TRANSFER';
export type InvoiceCategory = 'ROOM' | 'RESTAURANT' | 'ROOM_SERVICE' | 'LAUNDRY' | 'MINIBAR' | 'SPA' | 'MISC';

export type RequestPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type RequestStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type ShiftType = 'MORNING' | 'EVENING' | 'NIGHT';

export interface RoomType {
  id: number;
  name: string;
  code: string;
  baseRate: number;
  maxOccupancy: number;
  amenities: string;
  description: string;
}

export interface Room {
  id: number;
  roomNumber: string;
  floor: number;
  roomTypeId: number;
  status: RoomStatus;
  cleanStatus: CleanStatus;
  currentRate?: number | null;
  notes?: string;
}

export interface Guest {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  address?: string;
  nationality: string;
  idType: 'PASSPORT' | 'DRIVING_LICENSE' | 'NATIONAL_ID' | 'OTHER';
  idNumber?: string;
  preferences?: string;
  remarks?: string;
  createdAt: string;
}

export interface Reservation {
  id: number;
  bookingReference: string;
  guestId: number;
  roomTypeId: number;
  assignedRoomId?: number | null;
  checkInDate: string; // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  numAdults: number;
  numChildren: number;
  ratePerNight: number;
  status: ReservationStatus;
  specialRequests?: string;
  createdBy?: string;
  createdAt: string;
}

export interface Stay {
  id: number;
  reservationId?: number | null;
  guestId: number;
  roomId: number;
  checkInTime: string;
  expectedCheckOut: string; // YYYY-MM-DD
  actualCheckOutTime?: string | null;
  numOccupants: number;
  ratePerNight: number;
  status: StayStatus;
  notes?: string;
  checkedInBy?: string;
  checkedOutBy?: string;
}

export interface InvoiceItem {
  id: string;
  category: InvoiceCategory;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  dateCharged: string;
}

export interface Payment {
  id: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate: string;
  transactionId?: string;
  notes?: string;
  recordedBy?: string;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  stayId: number;
  guestId: number;
  taxRatePercent: number; // e.g. 10 or 12
  discountAmount: number;
  discountReason?: string;
  status: InvoiceStatus;
  items: InvoiceItem[];
  payments: Payment[];
  createdAt: string;
}

export interface GuestRequest {
  id: number;
  stayId?: number | null;
  roomId: number;
  guestId: number;
  requestText: string;
  priority: RequestPriority;
  status: RequestStatus;
  createdAt: string;
  completedAt?: string | null;
}

export interface ShiftHandover {
  id: number;
  shift: ShiftType;
  date: string; // YYYY-MM-DD
  notes: string;
  pendingMatters: string;
  cashInDrawer: number;
  handedOverBy?: string;
  acknowledgedBy?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  user: string;
  action: string;
  details: string;
  timestamp: string;
}

