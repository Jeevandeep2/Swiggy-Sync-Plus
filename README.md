# 🍲 Swiggy Sync+

**Swiggy Sync+** transforms the solo food delivery experience into a coordinated, predictive ecosystem. Built with React 19, Vite, and Tailwind CSS, it replicates the exact premium UI/UX of Swiggy while introducing four groundbreaking "Sync" features.

---

## 🚀 Key Sync+ Features

### ⏰ 1. Schedule & Save ("The Time-Traveler’s Discount")
Instead oftreating food delivery as purely on-demand, this feature rewards users with **up to 15% off** when they pre-book meals.
- **Peak-Hour Relief**: Kitchens prep during lull periods (2–5 PM or after 9 PM) to avoid the rush.
- **Recurring Schedules**: Set a "Mon–Fri at 1:00 PM" lunch plan once and save every day.

### 🛵 2. Smart Shared Delivery ("Neighborhood Carpool")
Join a live delivery pool with neighbors in your apartment or tech park to **split delivery fees**.
- **Geofenced H3 Hexagons**: Clusters active carts within a 300-meter radius.
- **Detour Cap**: Strict 7-minute detour limit ensures food stays hot and delivery stays fast.

### 📡 3. Smart Restaurant Availability ("Beat-the-Rush Radar")
During peak hours when waits stretch past 60 minutes, the Radar dynamically swaps bottlenecks for faster, open alternatives.
- **One-Tap Cart Migration**: Automatically swaps your cart items to their culinary equivalents at a faster kitchen.
- **Dish-Level Embeddings**: Uses ingredient and spice-level similarity to find true equivalents.

### 👥 4. Friends Meal Circle ("Multiplayer Cart")
Eliminates the "send me screenshots" loop. Share a code/QR, everyone adds their items in real-time, and bills split automatically.
- **Proportional Bill Split**: Calculates individual totals including proportional shares of GST and packaging.
- **Live Sync Feed**: Real-time notifications when friends add items or lock the cart.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v3.4
- **Routing**: React Router DOM v6
- **State Management**: React Context API (Cart & Auth)
- **Engines**: 
  - `availability.ts`: Kitchen telemetry & dish similarity math
  - `sharedDelivery.ts`: Spatial pooling & batch constraints
  - `mealCircle.ts`: Multi-participant split algorithms
- **Persistence**: `localStorage` session & order store

---

## 🏁 Getting Started

1. **Clone the repo**:
   ```bash
   git clone https://github.com/Jeevandeep2/Swiggy-Sync-Plus.git
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Run development server**:
   ```bash
   npm run dev
   ```
4. **Login**: Use any 10-digit phone number and the demo OTP: `123456`.

---

## 📱 Exact UI/UX Replication
Every screen has been meticulously crafted to match the reference layouts:
- **Image 7/8**: Homepage Hero & Category Carousel
- **Image 15**: Profile & "one ACTIVE" Membership Hub
- **Image 17**: Real-time Friends Meal Circle dashboard

---

🤖 *Engineered by Jeevandeep K with Sync+ Smart Technology.*
