import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Room, RoomType, Guest, Reservation, Stay, Invoice, InvoiceItem,
  Payment, GuestRequest, ShiftHandover, ActivityLog, RoomStatus, RequestStatus, ShiftType, PaymentMethod, InvoiceCategory
} from '../types/pms';
import {
  initialRooms, initialRoomTypes, initialGuests, initialReservations,
  initialStays, initialInvoices, initialRequests, initialHandovers, initialActivityLogs
} from '../data/initialData';

interface PMSContextType {
  rooms: Room[];
  roomTypes: RoomType[];
  guests: Guest[];
  reservations: Reservation[];
  stays: Stay[];
  invoices: Invoice[];
  requests: GuestRequest[];
  handovers: ShiftHandover[];
  activityLogs: ActivityLog[];

  // Helper getters
  getRoom: (id: number) => Room | undefined;
  getRoomType: (id: number) => RoomType | undefined;
  getGuest: (id: number) => Guest | undefined;
  getStayForRoom: (roomId: number) => Stay | undefined;
  getReservationForRoom: (roomId: number) => Reservation | undefined;
  getInvoiceForStay: (stayId: number) => Invoice | undefined;
  calculateInvoiceTotals: (invoice: Invoice) => {
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
    paid: number;
    balance: number;
  };

  // Operations
  walkInCheckIn: (data: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    nationality: string;
    idType: 'PASSPORT' | 'DRIVING_LICENSE' | 'NATIONAL_ID' | 'OTHER';
    idNumber?: string;
    roomId: number;
    checkOutDate: string;
    numOccupants: number;
    customRate?: number;
    notes?: string;
  }) => { stayId: number; invoiceId: number };

  createReservation: (data: {
    guestId?: number;
    newGuest?: { firstName: string; lastName: string; phone: string; email?: string; nationality?: string };
    roomTypeId: number;
    assignedRoomId?: number | null;
    checkInDate: string;
    checkOutDate: string;
    numAdults: number;
    numChildren: number;
    ratePerNight: number;
    specialRequests?: string;
  }) => Reservation;

  checkInReservation: (reservationId: number, roomId: number, numOccupants: number, notes?: string) => { stayId: number; invoiceId: number };

  checkOutStay: (data: {
    stayId: number;
    paymentMethod: PaymentMethod;
    amountPaid: number;
    transactionId?: string;
    discountAmount?: number;
    discountReason?: string;
    notes?: string;
  }) => void;

  markRoomClean: (roomId: number) => void;
  updateRoomStatus: (roomId: number, status: RoomStatus) => void;
  updateRoomRate: (roomId: number, rate: number | null) => void;

  addInvoiceItem: (invoiceId: number, item: { category: InvoiceCategory; description: string; quantity: number; unitPrice: number }) => void;
  recordPayment: (invoiceId: number, payment: { amount: number; paymentMethod: PaymentMethod; transactionId?: string; notes?: string }) => void;

  createGuest: (guest: Omit<Guest, 'id' | 'createdAt'>) => Guest;
  updateGuest: (id: number, data: Partial<Guest>) => void;

  createGuestRequest: (data: { roomId: number; guestId: number; requestText: string; priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' }) => void;
  updateRequestStatus: (requestId: number, status: RequestStatus) => void;

  createShiftHandover: (data: { shift: ShiftType; notes: string; pendingMatters: string; cashInDrawer: number }) => void;
  
  resetToDemoData: () => void;
}

const PMSContext = createContext<PMSContextType | undefined>(undefined);

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(`wcsc_pms_${key}`) || localStorage.getItem(`mnv_pms_${key}`) || localStorage.getItem(`grand_horizon_pms_${key}`);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(`wcsc_pms_${key}`, JSON.stringify(value));
  } catch (e) {
    console.error('Storage error', e);
  }
}

export const PMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [rooms, setRooms] = useState<Room[]>(() => loadFromStorage('rooms', initialRooms));
  const [roomTypes] = useState<RoomType[]>(() => loadFromStorage('room_types', initialRoomTypes));
  const [guests, setGuests] = useState<Guest[]>(() => loadFromStorage('guests', initialGuests));
  const [reservations, setReservations] = useState<Reservation[]>(() => loadFromStorage('reservations', initialReservations));
  const [stays, setStays] = useState<Stay[]>(() => loadFromStorage('stays', initialStays));
  const [invoices, setInvoices] = useState<Invoice[]>(() => loadFromStorage('invoices', initialInvoices));
  const [requests, setRequests] = useState<GuestRequest[]>(() => loadFromStorage('requests', initialRequests));
  const [handovers, setHandovers] = useState<ShiftHandover[]>(() => loadFromStorage('handovers', initialHandovers));
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => loadFromStorage('activity_logs', initialActivityLogs));

  useEffect(() => saveToStorage('rooms', rooms), [rooms]);
  useEffect(() => saveToStorage('guests', guests), [guests]);
  useEffect(() => saveToStorage('reservations', reservations), [reservations]);
  useEffect(() => saveToStorage('stays', stays), [stays]);
  useEffect(() => saveToStorage('invoices', invoices), [invoices]);
  useEffect(() => saveToStorage('requests', requests), [requests]);
  useEffect(() => saveToStorage('handovers', handovers), [handovers]);
  useEffect(() => saveToStorage('activity_logs', activityLogs), [activityLogs]);

  const logActivity = (action: string, details: string) => {
    const newLog: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      user: 'Front Desk',
      action,
      details,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  const getRoom = (id: number) => rooms.find(r => r.id === id);
  const getRoomType = (id: number) => roomTypes.find(rt => rt.id === id);
  const getGuest = (id: number) => guests.find(g => g.id === id);
  const getStayForRoom = (roomId: number) => stays.find(s => s.roomId === roomId && s.status === 'ACTIVE');
  const getReservationForRoom = (roomId: number) => {
    const today = new Date().toISOString().split('T')[0];
    return reservations.find(r => r.assignedRoomId === roomId && r.status === 'CONFIRMED' && r.checkInDate <= today && r.checkOutDate >= today);
  };
  const getInvoiceForStay = (stayId: number) => invoices.find(inv => inv.stayId === stayId);

  const calculateInvoiceTotals = (invoice: Invoice) => {
    const subtotal = invoice.items.reduce((sum, item) => sum + (item.amount || 0), 0);
    const discount = invoice.discountAmount || 0;
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = Math.round((taxableAmount * (invoice.taxRatePercent || 0)) / 100);
    const total = taxableAmount + tax;
    const paid = invoice.payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const balance = Math.max(0, total - paid);
    return { subtotal, discount, tax, total, paid, balance };
  };

  const walkInCheckIn = (data: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    nationality: string;
    idType: 'PASSPORT' | 'DRIVING_LICENSE' | 'NATIONAL_ID' | 'OTHER';
    idNumber?: string;
    roomId: number;
    checkOutDate: string;
    numOccupants: number;
    customRate?: number;
    notes?: string;
  }) => {
    const today = new Date().toISOString().split('T')[0];
    const targetRoom = rooms.find(r => r.id === data.roomId);
    if (!targetRoom) throw new Error('Room not found');

    const roomType = roomTypes.find(rt => rt.id === targetRoom.roomTypeId);
    const effectiveRate = data.customRate || targetRoom.currentRate || roomType?.baseRate || 2000;

    // 1. Get or create guest
    let guest = guests.find(g => g.phone === data.phone);
    if (!guest) {
      const newGuestId = Math.max(...guests.map(g => g.id), 0) + 1;
      guest = {
        id: newGuestId,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        email: data.email || '',
        nationality: data.nationality,
        idType: data.idType,
        idNumber: data.idNumber || '',
        createdAt: new Date().toISOString()
      };
      setGuests(prev => [guest!, ...prev]);
    }

    // 2. Mark room OCCUPIED and DIRTY
    setRooms(prev => prev.map(r => r.id === data.roomId ? { ...r, status: 'OCCUPIED', cleanStatus: 'DIRTY' } : r));

    // 3. Calculate nights
    const diffTime = Math.abs(new Date(data.checkOutDate).getTime() - new Date(today).getTime());
    const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    // 4. Create Stay
    const newStayId = Math.max(...stays.map(s => s.id), 0) + 1;
    const newStay: Stay = {
      id: newStayId,
      reservationId: null,
      guestId: guest.id,
      roomId: data.roomId,
      checkInTime: new Date().toISOString(),
      expectedCheckOut: data.checkOutDate,
      actualCheckOutTime: null,
      numOccupants: data.numOccupants,
      ratePerNight: effectiveRate,
      status: 'ACTIVE',
      notes: data.notes || 'Walk-in Guest Check-in',
      checkedInBy: 'Front Desk'
    };
    setStays(prev => [newStay, ...prev]);

    // 5. Create Invoice with initial room charge
    const newInvoiceId = Math.max(...invoices.map(inv => inv.id), 0) + 1;
    const roomChargeAmount = nights * effectiveRate;
    const newInvoice: Invoice = {
      id: newInvoiceId,
      invoiceNumber: `INV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(newInvoiceId).padStart(4, '0')}`,
      stayId: newStayId,
      guestId: guest.id,
      taxRatePercent: 12,
      discountAmount: 0,
      status: 'UNPAID',
      items: [
        {
          id: `item-${Date.now()}`,
          category: 'ROOM',
          description: `Room Charge (${nights} night${nights > 1 ? 's' : ''} @ ₹${effectiveRate.toLocaleString('en-IN')}/night)`,
          quantity: nights,
          unitPrice: effectiveRate,
          amount: roomChargeAmount,
          dateCharged: today
        }
      ],
      payments: [],
      createdAt: new Date().toISOString()
    };
    setInvoices(prev => [newInvoice, ...prev]);

    logActivity('WALK_IN', `Walk-in check-in for ${guest.firstName} ${guest.lastName} into Room ${targetRoom.roomNumber}`);
    return { stayId: newStayId, invoiceId: newInvoiceId };
  };

  const createReservation = (data: {
    guestId?: number;
    newGuest?: { firstName: string; lastName: string; phone: string; email?: string; nationality?: string };
    roomTypeId: number;
    assignedRoomId?: number | null;
    checkInDate: string;
    checkOutDate: string;
    numAdults: number;
    numChildren: number;
    ratePerNight: number;
    specialRequests?: string;
  }) => {
    let targetGuestId = data.guestId;
    if (!targetGuestId && data.newGuest) {
      const newGuestId = Math.max(...guests.map(g => g.id), 0) + 1;
      const createdGuest: Guest = {
        id: newGuestId,
        firstName: data.newGuest.firstName,
        lastName: data.newGuest.lastName,
        phone: data.newGuest.phone,
        email: data.newGuest.email || '',
        nationality: data.newGuest.nationality || 'Indian',
        idType: 'PASSPORT',
        createdAt: new Date().toISOString()
      };
      setGuests(prev => [createdGuest, ...prev]);
      targetGuestId = newGuestId;
    }

    const today = new Date().toISOString().split('T')[0];
    const newResId = Math.max(...reservations.map(r => r.id), 0) + 1;
    const randomHex = Math.random().toString(16).substring(2, 8).toUpperCase();
    const dateFormatted = today.replace(/-/g, '');
    const bookingRef = `RES-${dateFormatted}-${randomHex}`;

    const newRes: Reservation = {
      id: newResId,
      bookingReference: bookingRef,
      guestId: targetGuestId || 1,
      roomTypeId: data.roomTypeId,
      assignedRoomId: data.assignedRoomId || null,
      checkInDate: data.checkInDate,
      checkOutDate: data.checkOutDate,
      numAdults: data.numAdults,
      numChildren: data.numChildren,
      ratePerNight: data.ratePerNight,
      status: 'CONFIRMED',
      specialRequests: data.specialRequests || '',
      createdBy: 'Front Desk',
      createdAt: new Date().toISOString()
    };

    setReservations(prev => [newRes, ...prev]);

    // If room is assigned and check-in is today, mark room RESERVED
    if (data.assignedRoomId && data.checkInDate === today) {
      setRooms(prev => prev.map(r => r.id === data.assignedRoomId ? { ...r, status: 'RESERVED' } : r));
    }

    const guestObj = guests.find(g => g.id === targetGuestId);
    logActivity('RESERVATION_CREATE', `Created reservation ${bookingRef} for ${guestObj ? guestObj.firstName : 'Guest'}`);
    return newRes;
  };

  const checkInReservation = (reservationId: number, roomId: number, numOccupants: number, notes?: string) => {
    const today = new Date().toISOString().split('T')[0];
    const res = reservations.find(r => r.id === reservationId);
    if (!res) throw new Error('Reservation not found');

    const targetRoom = rooms.find(r => r.id === roomId);
    if (!targetRoom) throw new Error('Room not found');

    // 1. Update reservation status
    setReservations(prev => prev.map(r => r.id === reservationId ? { ...r, status: 'CHECKED_IN', assignedRoomId: roomId } : r));

    // 2. Mark room OCCUPIED and DIRTY
    setRooms(prev => prev.map(r => r.id === roomId ? { ...r, status: 'OCCUPIED', cleanStatus: 'DIRTY' } : r));

    // 3. Create Stay
    const diffTime = Math.abs(new Date(res.checkOutDate).getTime() - new Date(res.checkInDate).getTime());
    const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    const newStayId = Math.max(...stays.map(s => s.id), 0) + 1;
    const newStay: Stay = {
      id: newStayId,
      reservationId: res.id,
      guestId: res.guestId,
      roomId: roomId,
      checkInTime: new Date().toISOString(),
      expectedCheckOut: res.checkOutDate,
      actualCheckOutTime: null,
      numOccupants: numOccupants || res.numAdults,
      ratePerNight: res.ratePerNight,
      status: 'ACTIVE',
      notes: notes || res.specialRequests || 'Reservation Check-In',
      checkedInBy: 'Front Desk'
    };
    setStays(prev => [newStay, ...prev]);

    // 4. Create Invoice
    const newInvoiceId = Math.max(...invoices.map(inv => inv.id), 0) + 1;
    const roomCharge = nights * res.ratePerNight;
    const newInvoice: Invoice = {
      id: newInvoiceId,
      invoiceNumber: `INV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(newInvoiceId).padStart(4, '0')}`,
      stayId: newStayId,
      guestId: res.guestId,
      taxRatePercent: 12,
      discountAmount: 0,
      status: 'UNPAID',
      items: [
        {
          id: `item-${Date.now()}`,
          category: 'ROOM',
          description: `Room Charge (${nights} night${nights > 1 ? 's' : ''} @ ₹${res.ratePerNight.toLocaleString('en-IN')}/night)`,
          quantity: nights,
          unitPrice: res.ratePerNight,
          amount: roomCharge,
          dateCharged: today
        }
      ],
      payments: [],
      createdAt: new Date().toISOString()
    };
    setInvoices(prev => [newInvoice, ...prev]);

    const guestObj = guests.find(g => g.id === res.guestId);
    logActivity('CHECK_IN', `Checked in ${guestObj ? guestObj.firstName + ' ' + guestObj.lastName : 'Guest'} into Room ${targetRoom.roomNumber} (Ref: ${res.bookingReference})`);
    return { stayId: newStayId, invoiceId: newInvoiceId };
  };

  const checkOutStay = (data: {
    stayId: number;
    paymentMethod: PaymentMethod;
    amountPaid: number;
    transactionId?: string;
    discountAmount?: number;
    discountReason?: string;
    notes?: string;
  }) => {
    const stay = stays.find(s => s.id === data.stayId);
    if (!stay) return;

    // 1. Record payment & discount on invoice
    const invoice = invoices.find(inv => inv.stayId === data.stayId);
    if (invoice) {
      const updatedPayments = [...invoice.payments];
      if (data.amountPaid > 0) {
        updatedPayments.push({
          id: `pay-${Date.now()}`,
          amount: data.amountPaid,
          paymentMethod: data.paymentMethod,
          paymentDate: new Date().toISOString(),
          transactionId: data.transactionId || 'FRONT_DESK_SETTLEMENT',
          notes: data.notes || 'Final check-out balance settlement',
          recordedBy: 'Front Desk'
        });
      }

      setInvoices(prev => prev.map(inv => {
        if (inv.id !== invoice.id) return inv;
        const newDiscount = (inv.discountAmount || 0) + (data.discountAmount || 0);
        return {
          ...inv,
          discountAmount: newDiscount,
          discountReason: data.discountReason || inv.discountReason,
          payments: updatedPayments,
          status: 'PAID'
        };
      }));
    }

    // 2. Mark stay CHECKED_OUT
    setStays(prev => prev.map(s => s.id === data.stayId ? {
      ...s,
      status: 'CHECKED_OUT',
      actualCheckOutTime: new Date().toISOString(),
      checkedOutBy: 'Front Desk'
    } : s));

    // 3. Mark reservation CHECKED_OUT
    if (stay.reservationId) {
      setReservations(prev => prev.map(r => r.id === stay.reservationId ? { ...r, status: 'CHECKED_OUT' } : r));
    }

    // 4. Release room to Housekeeping (status: CLEANING, cleanStatus: DIRTY)
    const room = rooms.find(r => r.id === stay.roomId);
    setRooms(prev => prev.map(r => r.id === stay.roomId ? { ...r, status: 'CLEANING', cleanStatus: 'DIRTY' } : r));

    const guestObj = guests.find(g => g.id === stay.guestId);
    logActivity('CHECK_OUT', `Checked out ${guestObj ? guestObj.firstName + ' ' + guestObj.lastName : 'Guest'} from Room ${room?.roomNumber}. Room assigned to Cleaning.`);
  };

  const markRoomClean = (roomId: number) => {
    const room = rooms.find(r => r.id === roomId);
    setRooms(prev => prev.map(r => r.id === roomId ? { ...r, status: 'AVAILABLE', cleanStatus: 'CLEAN' } : r));
    logActivity('ROOM_CLEAN', `Room ${room?.roomNumber} marked Clean & Available by Housekeeping.`);
  };

  const updateRoomStatus = (roomId: number, status: RoomStatus) => {
    setRooms(prev => prev.map(r => r.id === roomId ? { ...r, status } : r));
  };

  const updateRoomRate = (roomId: number, rate: number | null) => {
    setRooms(prev => prev.map(r => r.id === roomId ? { ...r, currentRate: rate } : r));
  };

  const addInvoiceItem = (invoiceId: number, item: { category: InvoiceCategory; description: string; quantity: number; unitPrice: number }) => {
    const today = new Date().toISOString().split('T')[0];
    const newItem: InvoiceItem = {
      id: `item-${Date.now()}`,
      category: item.category,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      amount: item.quantity * item.unitPrice,
      dateCharged: today
    };

    setInvoices(prev => prev.map(inv => {
      if (inv.id !== invoiceId) return inv;
      const updatedItems = [...inv.items, newItem];
      return { ...inv, items: updatedItems };
    }));

    logActivity('ADD_CHARGE', `Added charge "${item.description}" (₹${item.quantity * item.unitPrice}) to invoice #${invoiceId}`);
  };

  const recordPayment = (invoiceId: number, payment: { amount: number; paymentMethod: PaymentMethod; transactionId?: string; notes?: string }) => {
    const newPay: Payment = {
      id: `pay-${Date.now()}`,
      amount: payment.amount,
      paymentMethod: payment.paymentMethod,
      paymentDate: new Date().toISOString(),
      transactionId: payment.transactionId || 'DIRECT_COUNTER',
      notes: payment.notes || 'Front Desk payment',
      recordedBy: 'Front Desk'
    };

    setInvoices(prev => prev.map(inv => {
      if (inv.id !== invoiceId) return inv;
      const updatedPayments = [...inv.payments, newPay];
      const totals = calculateInvoiceTotals({ ...inv, payments: updatedPayments });
      const newStatus = totals.balance <= 0 ? 'PAID' : 'PARTIAL';
      return { ...inv, payments: updatedPayments, status: newStatus };
    }));

    logActivity('PAYMENT', `Recorded payment of ₹${payment.amount.toLocaleString('en-IN')} on invoice #${invoiceId}`);
  };

  const createGuest = (data: Omit<Guest, 'id' | 'createdAt'>) => {
    const newId = Math.max(...guests.map(g => g.id), 0) + 1;
    const newGuest: Guest = {
      ...data,
      id: newId,
      createdAt: new Date().toISOString()
    };
    setGuests(prev => [newGuest, ...prev]);
    logActivity('GUEST_CREATE', `Registered new guest ${data.firstName} ${data.lastName} (${data.phone})`);
    return newGuest;
  };

  const updateGuest = (id: number, data: Partial<Guest>) => {
    setGuests(prev => prev.map(g => g.id === id ? { ...g, ...data } : g));
  };

  const createGuestRequest = (data: { roomId: number; guestId: number; requestText: string; priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' }) => {
    const newId = Math.max(...requests.map(r => r.id), 0) + 1;
    const newReq: GuestRequest = {
      id: newId,
      roomId: data.roomId,
      guestId: data.guestId,
      requestText: data.requestText,
      priority: data.priority,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };
    setRequests(prev => [newReq, ...prev]);
    const room = rooms.find(r => r.id === data.roomId);
    logActivity('SERVICE_REQUEST', `Logged service request for Room ${room?.roomNumber}: "${data.requestText}"`);
  };

  const updateRequestStatus = (requestId: number, status: RequestStatus) => {
    setRequests(prev => prev.map(r => r.id === requestId ? {
      ...r,
      status,
      completedAt: status === 'COMPLETED' ? new Date().toISOString() : r.completedAt
    } : r));
  };

  const createShiftHandover = (data: { shift: ShiftType; notes: string; pendingMatters: string; cashInDrawer: number }) => {
    const today = new Date().toISOString().split('T')[0];
    const newId = Math.max(...handovers.map(h => h.id), 0) + 1;
    const newHo: ShiftHandover = {
      id: newId,
      shift: data.shift,
      date: today,
      notes: data.notes,
      pendingMatters: data.pendingMatters,
      cashInDrawer: data.cashInDrawer,
      handedOverBy: 'Alex (GSA)',
      createdAt: new Date().toISOString()
    };
    setHandovers(prev => [newHo, ...prev]);
    logActivity('SHIFT_HANDOVER', `Recorded shift handover for ${data.shift} shift with ₹${data.cashInDrawer.toLocaleString('en-IN')} cash drawer.`);
  };

  const resetToDemoData = () => {
    localStorage.clear();
    setRooms(initialRooms);
    setGuests(initialGuests);
    setReservations(initialReservations);
    setStays(initialStays);
    setInvoices(initialInvoices);
    setRequests(initialRequests);
    setHandovers(initialHandovers);
    setActivityLogs(initialActivityLogs);
    logActivity('SYSTEM_RESET', 'Demo data reset to fresh hotel state.');
  };

  return (
    <PMSContext.Provider value={{
      rooms,
      roomTypes,
      guests,
      reservations,
      stays,
      invoices,
      requests,
      handovers,
      activityLogs,
      getRoom,
      getRoomType,
      getGuest,
      getStayForRoom,
      getReservationForRoom,
      getInvoiceForStay,
      calculateInvoiceTotals,
      walkInCheckIn,
      createReservation,
      checkInReservation,
      checkOutStay,
      markRoomClean,
      updateRoomStatus,
      updateRoomRate,
      addInvoiceItem,
      recordPayment,
      createGuest,
      updateGuest,
      createGuestRequest,
      updateRequestStatus,
      createShiftHandover,
      resetToDemoData
    }}>
      {children}
    </PMSContext.Provider>
  );
};

export const usePMS = () => {
  const context = useContext(PMSContext);
  if (!context) throw new Error('usePMS must be used within a PMSProvider');
  return context;
};

