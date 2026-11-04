# 🏨 Grand Horizon PMS — React & Vercel Deployment Guide

Aapka pura Hotel PMS software ab **React 19 + TypeScript + Tailwind CSS** me successfully convert ho chuka hai, jisme **INR (₹) currency**, modern luxury UI, aur **1-Click Vercel Deployment** supported hai.

---

## 🚀 Vercel Par Upload Kaise Karein (2 Simple Steps)

### Option 1: GitHub se Vercel (Recommended - 1 Click)

1. Apne terminal me code commit karke GitHub par push karein:
   ```bash
   git add .
   git commit -m "Convert PMS to modern React app for Vercel with INR currency"
   git push origin main
   ```

2. [Vercel](https://vercel.com) par jayein:
   - **Add New Project** par click karein.
   - Apna GitHub repository select karein (`pms software for gsa`).
   - Vercel automatically **Vite** framework detect kar lega:
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`
   - **Deploy** button dabayein!
   - 1 minute me aapka software live URL par chal jayega! 🎉

---

### Option 2: Vercel CLI se direct deploy

Agar aap bina GitHub ke direct terminal se deploy karna chahte hain:
```bash
npx vercel
```
Aur prompts follow karein:
- Link to existing project? **No**
- Project name: **grand-horizon-pms**
- Directory: **./**
- Override settings? **No**

---

## 💻 Local Machine Par Run Kaise Karein

Local browser me test karne ke liye:
```bash
npm run dev
```
Aur browser me open karein:
👉 `http://localhost:5173`

Production build verify karne ke liye:
```bash
npm run build
npm run preview
```

---

## ✨ Features & Modules Included

1. **₹ INR Indian Rupee System**: Sabhi room rates, guest bills, GST calculations, invoices, cash drawer aur reports Indian Rupees (₹) me hain.
2. **Interactive Room Matrix**: 4 floors ke 16 rooms with live colors (Green = Available, Red = Occupied, Amber = Reserved, Blue = Housekeeping, Slate = Maintenance).
3. **Walk-In Check-In**: Instant guest registration with Aadhaar / Passport ID masking and room assignment.
4. **Reservations & Arrivals**: Advance booking directory, date filter, 1-click check-in with pre-filled guest details (e.g. Bobby Sir's unassigned booking).
5. **In-House Guest Management**: Active stays list with room numbers, daily tariffs, and quick links to folio/checkout.
6. **Guest Folio & GST Invoicing**: Printable tax invoice with breakdown, add extra service charges (Restaurant, Room Service, Laundry, Spa), and record UPI / Card / Cash payments.
7. **Departures & Express Check-Out**: Settle balances, manager discount options, and automatic room release to Housekeeping queue.
8. **Shift Handover**: Shift logs (Morning / Evening / Night), cash in drawer count, and pending matters.
9. **Guest Service Requests**: Priority-tagged guest requests (Low, Medium, High, Urgent) with status updates.
10. **Verified Guest Directory**: Lifetime spend tracking, stay history, and document numbers (`•••• 4321`).
11. **Rooms Inventory Management**: Base rate override in ₹, clean/dirty toggle, and maintenance locks.
12. **Night Audit & CSV Reports**: Occupancy %, ADR (₹), RevPAR (₹), cashier breakdown, and instant CSV download for spreadsheets.
13. **Local Persistence**: Browser me data hamesha save rehta hai (`localStorage`), aur Topbar me **"Reset Demo"** button se aap jab chahe fresh demo data reload kar sakte hain.

