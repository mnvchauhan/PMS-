import React, { useState, useEffect } from 'react';
import { UserPlus, Bed, Calendar, ArrowLeft, CheckCircle2, IndianRupee } from 'lucide-react';
import { usePMS } from '../context/PMSContext';

interface WalkInProps {
  onNavigate: (tab: string, param?: any) => void;
  param?: { preselectedRoomId?: number };
}

export const WalkInCheckIn: React.FC<WalkInProps> = ({ onNavigate, param }) => {
  const { rooms, roomTypes, guests, walkInCheckIn, getRoomType } = usePMS();

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  // Available rooms (or currently preselected)
  const availableRooms = rooms.filter(r => r.status === 'AVAILABLE');

  const defaultRoomId = param?.preselectedRoomId || (availableRooms.length > 0 ? availableRooms[0].id : 0);

  const [roomId, setRoomId] = useState<number>(defaultRoomId);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [nationality, setNationality] = useState('Indian');
  const [idType, setIdType] = useState<'PASSPORT' | 'DRIVING_LICENSE' | 'NATIONAL_ID' | 'OTHER'>('NATIONAL_ID');
  const [idNumber, setIdNumber] = useState('');
  const [checkOutDate, setCheckOutDate] = useState(tomorrowStr);
  const [numOccupants, setNumOccupants] = useState(1);
  const [customRate, setCustomRate] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Selected room rate preview
  const selectedRoom = rooms.find(r => r.id === Number(roomId));
  const selectedRoomType = selectedRoom ? getRoomType(selectedRoom.roomTypeId) : null;
  const standardRate = selectedRoom?.currentRate || selectedRoomType?.baseRate || 2000;
  const effectiveRate = customRate ? Number(customRate) : standardRate;

  // Calculate estimated nights & total
  const diffTime = Math.abs(new Date(checkOutDate).getTime() - new Date(today).getTime());
  const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  const subtotal = nights * effectiveRate;
  const tax = Math.round((subtotal * 12) / 100);
  const total = subtotal + tax;

  // Auto-fill if phone matches existing guest
  const handlePhoneChange = (val: string) => {
    setPhone(val);
    const existing = guests.find(g => g.phone.replace(/\s+/g, '') === val.replace(/\s+/g, ''));
    if (existing) {
      setFirstName(existing.firstName);
      setLastName(existing.lastName);
      if (existing.email) setEmail(existing.email);
      if (existing.nationality) setNationality(existing.nationality);
      if (existing.idType) setIdType(existing.idType);
      if (existing.idNumber) setIdNumber(existing.idNumber);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomId) {
      setErrorMsg('Please select an available room.');
      return;
    }
    if (!firstName || !lastName || !phone) {
      setErrorMsg('Please provide guest first name, last name, and phone number.');
      return;
    }
    if (checkOutDate <= today) {
      setErrorMsg('Expected check-out date must be in the future.');
      return;
    }

    try {
      const res = walkInCheckIn({
        firstName,
        lastName,
        phone,
        email,
        nationality,
        idType,
        idNumber,
        roomId: Number(roomId),
        checkOutDate,
        numOccupants: Number(numOccupants),
        customRate: customRate ? Number(customRate) : undefined,
        notes
      });

      onNavigate('invoice', res.invoiceId);
    } catch (err: any) {
      setErrorMsg(err.message || 'Check-in failed');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => onNavigate('dashboard')}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-white border border-slate-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Front Desk Walk-In Check-In</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Instant check-in without advance reservation. Assign room, record guest ID, and generate folio.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold p-3.5 rounded-xl shadow-xs">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Guest Info & Stay Details (2 cols) */}
        <div className="md:col-span-2 space-y-6">
          {/* Guest Identity Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <h2 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Guest Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mobile Phone Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={e => handlePhoneChange(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">Existing guests auto-populate.</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  First Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  placeholder="e.g. Rahul"
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Last Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  placeholder="e.g. Verma"
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Government ID Type</label>
                <select
                  value={idType}
                  onChange={e => setIdType(e.target.value as any)}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                >
                  <option value="NATIONAL_ID">Aadhaar / National ID</option>
                  <option value="PASSPORT">Passport</option>
                  <option value="DRIVING_LICENSE">Driving License</option>
                  <option value="OTHER">Other ID</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ID Number</label>
                <input
                  type="text"
                  value={idNumber}
                  onChange={e => setIdNumber(e.target.value)}
                  placeholder="ID document number"
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Stay Particulars Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <h2 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Room & Rate Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Assign Room <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={roomId}
                  onChange={e => setRoomId(Number(e.target.value))}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                >
                  {rooms
                    .filter(r => r.status === 'AVAILABLE' || r.id === defaultRoomId)
                    .map(r => {
                      const rt = getRoomType(r.roomTypeId);
                      return (
                        <option key={r.id} value={r.id}>
                          Room {r.roomNumber} - {rt?.name} ({rt?.code}) - ₹{r.currentRate || rt?.baseRate}/nt
                        </option>
                      );
                    })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Expected Check-Out Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  min={tomorrowStr}
                  value={checkOutDate}
                  onChange={e => setCheckOutDate(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Number of Occupants</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={numOccupants}
                  onChange={e => setNumOccupants(Number(e.target.value))}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Agreed Rate / Night (₹)</label>
                <input
                  type="number"
                  value={customRate}
                  onChange={e => setCustomRate(e.target.value)}
                  placeholder={`Standard: ₹${standardRate}`}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Front Desk Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Special guest requests, airport drop, early morning call..."
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Billing Summary & Instant Confirmation (1 col) */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <h2 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Stay & Billing Summary</h2>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Room Assigned:</span>
                <strong className="text-slate-900">Room {selectedRoom?.roomNumber || '--'}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Category:</span>
                <span className="font-semibold text-slate-800">{selectedRoomType?.name}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Duration:</span>
                <span className="font-semibold text-slate-800">{nights} Night{nights > 1 ? 's' : ''}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Rate per Night:</span>
                <span className="font-semibold text-slate-800">₹{effectiveRate.toLocaleString('en-IN')}</span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between text-slate-600">
                <span>Room Charges:</span>
                <span className="font-semibold text-slate-900">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>State & GST (12%):</span>
                <span className="font-semibold text-slate-900">₹{tax.toLocaleString('en-IN')}</span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between items-center text-sm">
                <span className="font-extrabold text-slate-900">Estimated Total:</span>
                <span className="font-extrabold text-emerald-600 text-base">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete Check-In & Generate Folio</span>
            </button>

            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              Upon check-in, the room is marked Occupied and Dirty. Advance payment can be recorded immediately on the next screen.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};
