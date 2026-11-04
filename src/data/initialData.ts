import { RoomType, Room, Guest, Reservation, Stay, Invoice, GuestRequest, ShiftHandover, ActivityLog } from '../types/pms';

export const initialRoomTypes: RoomType[] = [
  {
    id: 1,
    name: 'Standard Single',
    code: 'SGL',
    baseRate: 1800,
    maxOccupancy: 1,
    amenities: 'Single Bed, High-speed Wi-Fi, Work Desk, En-suite Bathroom, LED TV',
    description: 'Cozy and comfortable single room tailored for solo travelers and business professionals.'
  },
  {
    id: 2,
    name: 'Deluxe Double',
    code: 'DLX',
    baseRate: 2800,
    maxOccupancy: 2,
    amenities: 'Queen Bed, City View Balcony, Mini Bar, Tea/Coffee Maker, Smart TV',
    description: 'Spacious deluxe room with premium bedding, aesthetic ambient lighting and city views.'
  },
  {
    id: 3,
    name: 'Executive Suite',
    code: 'STE',
    baseRate: 4500,
    maxOccupancy: 3,
    amenities: 'King Bed, Separate Living Area, Bathtub, Espresso Machine, Complimentary Breakfast',
    description: 'Luxurious suite featuring dedicated lounge space, marble bathroom, and executive lounge access.'
  },
  {
    id: 4,
    name: 'Presidential Luxury',
    code: 'PRS',
    baseRate: 8500,
    maxOccupancy: 4,
    amenities: 'Master King, Jacuzzi, Dining Room, Panoramic Skyline View, 24/7 Butler Service',
    description: 'The pinnacle of luxury hospitality offering top-floor panoramic vistas and bespoke concierge service.'
  }
];

export const initialRooms: Room[] = [
  // Floor 1
  { id: 1, roomNumber: '101', floor: 1, roomTypeId: 1, status: 'AVAILABLE', cleanStatus: 'CLEAN' },
  { id: 2, roomNumber: '102', floor: 1, roomTypeId: 2, status: 'OCCUPIED', cleanStatus: 'DIRTY' },
  { id: 3, roomNumber: '103', floor: 1, roomTypeId: 1, status: 'AVAILABLE', cleanStatus: 'CLEAN' },
  { id: 4, roomNumber: '104', floor: 1, roomTypeId: 2, status: 'CLEANING', cleanStatus: 'DIRTY' },
  { id: 5, roomNumber: '105', floor: 1, roomTypeId: 1, status: 'AVAILABLE', cleanStatus: 'CLEAN' },
  // Floor 2
  { id: 6, roomNumber: '201', floor: 2, roomTypeId: 2, status: 'OCCUPIED', cleanStatus: 'DIRTY' },
  { id: 7, roomNumber: '202', floor: 2, roomTypeId: 2, status: 'AVAILABLE', cleanStatus: 'CLEAN' },
  { id: 8, roomNumber: '203', floor: 2, roomTypeId: 3, status: 'RESERVED', cleanStatus: 'CLEAN' },
  { id: 9, roomNumber: '204', floor: 2, roomTypeId: 1, status: 'AVAILABLE', cleanStatus: 'CLEAN' },
  { id: 10, roomNumber: '205', floor: 2, roomTypeId: 2, status: 'OUT_OF_ORDER', cleanStatus: 'DIRTY', notes: 'AC repair in progress' },
  // Floor 3
  { id: 11, roomNumber: '301', floor: 3, roomTypeId: 3, status: 'AVAILABLE', cleanStatus: 'CLEAN' },
  { id: 12, roomNumber: '302', floor: 3, roomTypeId: 3, status: 'AVAILABLE', cleanStatus: 'CLEAN' },
  { id: 13, roomNumber: '303', floor: 3, roomTypeId: 2, status: 'CLEANING', cleanStatus: 'DIRTY' },
  { id: 14, roomNumber: '304', floor: 3, roomTypeId: 3, status: 'AVAILABLE', cleanStatus: 'CLEAN' },
  // Floor 4
  { id: 15, roomNumber: '401', floor: 4, roomTypeId: 4, status: 'AVAILABLE', cleanStatus: 'CLEAN' },
  { id: 16, roomNumber: '402', floor: 4, roomTypeId: 4, status: 'OCCUPIED', cleanStatus: 'DIRTY' }
];

export const initialGuests: Guest[] = [
  {
    id: 1,
    firstName: 'Bobby',
    lastName: 'Sir',
    phone: '+91 98765 43210',
    email: 'bobby.sir@example.com',
    address: 'Connaught Place, New Delhi',
    nationality: 'Indian',
    idType: 'PASSPORT',
    idNumber: 'Z9823412',
    preferences: 'Quiet high-floor room, Extra drinking water, Morning newspaper',
    remarks: 'VIP Corporate Guest',
    createdAt: '2026-11-04T07:30:00Z'
  },
  {
    id: 2,
    firstName: 'Priya',
    lastName: 'Sharma',
    phone: '+91 99881 12233',
    email: 'priya.sharma@horizon.com',
    address: 'Indiranagar, Bengaluru',
    nationality: 'Indian',
    idType: 'NATIONAL_ID',
    idNumber: 'AADHAAR-8839210',
    preferences: 'Late checkout requested, Feather pillows',
    remarks: 'Loyalty Member (Silver)',
    createdAt: '2026-11-01T10:15:00Z'
  },
  {
    id: 3,
    firstName: 'Carlos',
    lastName: 'Mendez',
    phone: '+34 612 345 678',
    email: 'carlos.m@madridtech.es',
    address: 'Calle Gran Via, Madrid, Spain',
    nationality: 'Spanish',
    idType: 'PASSPORT',
    idNumber: 'ESP-899120',
    preferences: 'Non-smoking, Continental Breakfast',
    remarks: 'International traveler',
    createdAt: '2026-11-02T14:20:00Z'
  },
  {
    id: 4,
    firstName: 'MNV',
    lastName: 'Chauhan',
    phone: '+91 98110 55443',
    email: 'mnv.chauhan@example.com',
    address: 'Civil Lines, Jaipur',
    nationality: 'Indian',
    idType: 'DRIVING_LICENSE',
    idNumber: 'RJ-14-2022001',
    preferences: 'Fast Wi-Fi, King Bed',
    remarks: 'Regular Front Office Guest',
    createdAt: '2026-11-03T09:00:00Z'
  },
  {
    id: 5,
    firstName: 'Elena',
    lastName: 'Rostova',
    phone: '+44 7700 900123',
    email: 'elena.rostova@london.co.uk',
    address: 'Kensington, London, UK',
    nationality: 'British',
    idType: 'PASSPORT',
    idNumber: 'GBR-772910',
    preferences: 'Ocean/Skyline facing suite, airport transfer',
    remarks: 'Executive booking',
    createdAt: '2026-11-03T11:45:00Z'
  }
];

// Today's date in local ISO
const todayStr = new Date().toISOString().split('T')[0];
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowStr = tomorrow.toISOString().split('T')[0];

const dayAfter = new Date();
dayAfter.setDate(dayAfter.getDate() + 2);
const dayAfterStr = dayAfter.toISOString().split('T')[0];

export const initialReservations: Reservation[] = [
  {
    id: 13,
    bookingReference: 'RES-20261104-AE3F6A',
    guestId: 1, // Bobby Sir
    roomTypeId: 2, // Deluxe Double
    assignedRoomId: null, // Awaiting room assignment!
    checkInDate: todayStr,
    checkOutDate: tomorrowStr,
    numAdults: 2,
    numChildren: 0,
    ratePerNight: 2800,
    status: 'CONFIRMED',
    specialRequests: 'Prefers high floor room with extra towels.',
    createdBy: 'Front Desk',
    createdAt: '2026-11-04T07:33:18Z'
  },
  {
    id: 14,
    bookingReference: 'RES-20261104-B47C12',
    guestId: 4, // MNV Chauhan
    roomTypeId: 3, // Executive Suite
    assignedRoomId: 8, // Room 203
    checkInDate: todayStr,
    checkOutDate: dayAfterStr,
    numAdults: 2,
    numChildren: 1,
    ratePerNight: 4500,
    status: 'CONFIRMED',
    specialRequests: 'Early check-in around 2 PM.',
    createdBy: 'Front Desk',
    createdAt: '2026-11-04T08:15:00Z'
  }
];

export const initialStays: Stay[] = [
  {
    id: 1,
    reservationId: null,
    guestId: 2, // Priya Sharma
    roomId: 2, // Room 102
    checkInTime: `${todayStr}T09:30:00`,
    expectedCheckOut: tomorrowStr,
    actualCheckOutTime: null,
    numOccupants: 1,
    ratePerNight: 2800,
    status: 'ACTIVE',
    notes: 'Walk-in guest. Fast check-in completed.',
    checkedInBy: 'Front Desk'
  },
  {
    id: 2,
    reservationId: null,
    guestId: 3, // Carlos Mendez
    roomId: 6, // Room 201
    checkInTime: `${todayStr}T11:00:00`,
    expectedCheckOut: dayAfterStr,
    actualCheckOutTime: null,
    numOccupants: 2,
    ratePerNight: 2800,
    status: 'ACTIVE',
    notes: 'Conference attendee.',
    checkedInBy: 'Front Desk'
  },
  {
    id: 3,
    reservationId: null,
    guestId: 5, // Elena Rostova
    roomId: 16, // Room 402
    checkInTime: `${todayStr}T08:00:00`,
    expectedCheckOut: dayAfterStr,
    actualCheckOutTime: null,
    numOccupants: 2,
    ratePerNight: 8500,
    status: 'ACTIVE',
    notes: 'Presidential Suite booking. VIP welcome kit provided.',
    checkedInBy: 'Manager'
  }
];

export const initialInvoices: Invoice[] = [
  {
    id: 1,
    invoiceNumber: 'INV-202611-0001',
    stayId: 1,
    guestId: 2,
    taxRatePercent: 12,
    discountAmount: 0,
    status: 'PARTIAL',
    items: [
      {
        id: 'item-1',
        category: 'ROOM',
        description: 'Room Charge (1 night @ ₹2,800/night)',
        quantity: 1,
        unitPrice: 2800,
        amount: 2800,
        dateCharged: todayStr
      },
      {
        id: 'item-2',
        category: 'ROOM_SERVICE',
        description: 'Club Sandwich & Fresh Lime Soda',
        quantity: 1,
        unitPrice: 450,
        amount: 450,
        dateCharged: todayStr
      }
    ],
    payments: [
      {
        id: 'pay-1',
        amount: 1500,
        paymentMethod: 'UPI_ONLINE',
        paymentDate: `${todayStr}T09:45:00`,
        transactionId: 'UPI-7788192011',
        notes: 'Advance deposit paid at check-in',
        recordedBy: 'Front Desk'
      }
    ],
    createdAt: `${todayStr}T09:30:00`
  },
  {
    id: 2,
    invoiceNumber: 'INV-202611-0002',
    stayId: 2,
    guestId: 3,
    taxRatePercent: 12,
    discountAmount: 200,
    discountReason: 'Corporate Booking Courtesy',
    status: 'UNPAID',
    items: [
      {
        id: 'item-3',
        category: 'ROOM',
        description: 'Room Charge (2 nights @ ₹2,800/night)',
        quantity: 2,
        unitPrice: 2800,
        amount: 5600,
        dateCharged: todayStr
      },
      {
        id: 'item-4',
        category: 'MINIBAR',
        description: 'Premium Roasted Almonds & Mineral Water',
        quantity: 2,
        unitPrice: 180,
        amount: 360,
        dateCharged: todayStr
      }
    ],
    payments: [],
    createdAt: `${todayStr}T11:00:00`
  },
  {
    id: 3,
    invoiceNumber: 'INV-202611-0003',
    stayId: 3,
    guestId: 5,
    taxRatePercent: 18,
    discountAmount: 0,
    status: 'PARTIAL',
    items: [
      {
        id: 'item-5',
        category: 'ROOM',
        description: 'Presidential Suite (2 nights @ ₹8,500/night)',
        quantity: 2,
        unitPrice: 8500,
        amount: 17000,
        dateCharged: todayStr
      },
      {
        id: 'item-6',
        category: 'SPA',
        description: 'Ayurvedic Aromatherapy Treatment (60 mins)',
        quantity: 1,
        unitPrice: 3200,
        amount: 3200,
        dateCharged: todayStr
      }
    ],
    payments: [
      {
        id: 'pay-2',
        amount: 10000,
        paymentMethod: 'CREDIT_CARD',
        paymentDate: `${todayStr}T08:15:00`,
        transactionId: 'AUTH-CC-994102',
        notes: 'Deposit pre-authorization via Visa',
        recordedBy: 'Manager'
      }
    ],
    createdAt: `${todayStr}T08:00:00`
  }
];

export const initialRequests: GuestRequest[] = [
  {
    id: 1,
    stayId: 1,
    roomId: 2,
    guestId: 2,
    requestText: '2 extra memory foam pillows and dental hygiene kit requested',
    priority: 'MEDIUM',
    status: 'IN_PROGRESS',
    createdAt: `${todayStr}T10:00:00`
  },
  {
    id: 2,
    stayId: 3,
    roomId: 16,
    guestId: 5,
    requestText: 'Airport luxury sedan transfer needed tomorrow morning at 08:30 AM',
    priority: 'HIGH',
    status: 'PENDING',
    createdAt: `${todayStr}T11:30:00`
  },
  {
    id: 3,
    stayId: 2,
    roomId: 6,
    guestId: 3,
    requestText: 'Iron and ironing board to be sent to room',
    priority: 'LOW',
    status: 'COMPLETED',
    createdAt: `${todayStr}T11:15:00`,
    completedAt: `${todayStr}T11:40:00`
  }
];

export const initialHandovers: ShiftHandover[] = [
  {
    id: 1,
    shift: 'MORNING',
    date: todayStr,
    notes: 'Shift opened smoothly. Verified physical cash balance. VIP guest Bobby Sir arriving today for check-in. Room 205 AC technician scheduled for inspection at 3 PM.',
    pendingMatters: '1. Follow up with housekeeping on Room 104 and 303 cleaning turnover.\n2. Ensure airport transfer is booked for Room 402 Elena Rostova.',
    cashInDrawer: 14500,
    handedOverBy: 'Alex (GSA)',
    acknowledgedBy: 'Sophia (Manager)',
    createdAt: `${todayStr}T08:00:00`
  }
];

export const initialActivityLogs: ActivityLog[] = [
  {
    id: 'log-1',
    user: 'Front Desk',
    action: 'CHECK_IN',
    details: 'Checked in Elena Rostova to Room 402 (Presidential Luxury)',
    timestamp: `${todayStr} 08:00`
  },
  {
    id: 'log-2',
    user: 'Front Desk',
    action: 'PAYMENT',
    details: 'Recorded advance card payment of ₹10,000 on INV-202611-0003',
    timestamp: `${todayStr} 08:15`
  },
  {
    id: 'log-3',
    user: 'Front Desk',
    action: 'WALK_IN',
    details: 'Walk-in check-in for Priya Sharma into Room 102 (Deluxe Double)',
    timestamp: `${todayStr} 09:30`
  },
  {
    id: 'log-4',
    user: 'Front Desk',
    action: 'RESERVATION_CREATE',
    details: 'Created reservation RES-20261104-AE3F6A for Bobby Sir',
    timestamp: `${todayStr} 07:33`
  }
];

