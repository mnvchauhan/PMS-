# 🏨 Grand Horizon Hotel — Front Office PMS (Property Management System)

A modern, high-performance, and responsive **Hotel Property Management System (PMS)** built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS**. Designed specifically for hotel front desks, Guest Service Associates (GSA), and hospitality managers.

Configured with all pricing, tariffs, and GST billing in **Indian Rupees (INR ₹)** and optimized for **1-Click deployment on Vercel**.

---

## 🚀 Quick Deployment to Vercel

### Option 1: GitHub Integration (Recommended)
1. Push your repository to GitHub:
   ```bash
   git add .
   git commit -m "Deploy modern React PMS with INR currency"
   git push origin main
   ```
2. Go to [Vercel](https://vercel.com) and click **"Add New Project"**.
3. Select your repository. Vercel automatically detects the **Vite** framework:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**. Your app will be live globally in less than a minute!

---

## 💻 Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the local development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

3. Build for production:
   ```bash
   npm run build
   ```

4. Preview production build locally:
   ```bash
   npm run preview
   ```

---

## 🏨 Key PMS Features & Capabilities

- 📊 **Executive Dashboard**: Live occupancy rate (%), arrivals count, active in-house guests, and pending cashier balances.
- 🛏️ **Visual Room Matrix**: 4-floor interactive room rack with real-time status indicators (Available, Occupied, Reserved, Cleaning, Maintenance).
- ⚡ **Walk-In Check-In**: Accelerated guest registration, document masking for privacy (`•••• 4321`), room selection, and instant folio generation.
- 📅 **Reservations & Arrivals**: Complete booking directory with search, advance reservation scheduling, and 1-click check-in.
- 👥 **In-House Guest Management**: Real-time roster of checked-in guests, room assignments, stay periods, and quick folio/check-out access.
- 🧾 **GST Folio & Invoicing**: Itemized guest invoices, extra charges (Dining, Room Service, Laundry, Spa), and payment collection (UPI/QR, POS Card, Cash, Corporate).
- 🚪 **Express Check-Out**: Settle outstanding balances in ₹ with optional discounts, and automatically release rooms to the housekeeping queue.
- 📋 **Shift Handovers**: Front-desk shift logs (Morning, Evening, Night) with drawer cash auditing and pending matters.
- 🛎️ **Service Requests**: Priority tracking (Urgent, High, Medium, Low) for housekeeping and maintenance tickets.
- 👤 **Guest Directory**: Verified guest database with stay history and lifetime spend in INR.
- 📈 **Audit Reports & Analytics**: Occupancy %, ADR (₹), RevPAR (₹), and instant CSV downloads for accounting and night audit.
- 💾 **Local Persistence**: Full `localStorage` persistence with a topbar **"Reset Demo Data"** action.

---

## 📁 Project Architecture

```
├── src/
│   ├── components/
│   │   └── Layout/          # Topbar (clock, actions) & responsive Sidebar
│   ├── context/
│   │   └── PMSContext.tsx   # Global state, persistence & PMS operations
│   ├── data/
│   │   └── initialData.ts   # Seed hotel data (rooms, guests, reservations)
│   ├── pages/               # Dashboard, Matrix, WalkIn, Folio, Checkout, etc.
│   ├── types/
│   │   └── pms.ts           # TypeScript models and interfaces
│   ├── App.tsx              # Main application shell & tab routing
│   ├── index.css            # Tailwind CSS styling
│   └── main.tsx             # Root React mount
├── vercel.json              # Vercel SPA rewrite & build configuration
├── vite.config.ts           # Vite + Tailwind CSS plugin setup
├── tsconfig.json            # Strict TypeScript configuration
└── package.json             # React 19, Lucide, Tailwind v4
```
