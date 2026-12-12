# SplitMate – Smart Group Expense Management Platform 🏖️💸

**SplitMate** is a modern, responsive, full-stack fintech web application designed for friends traveling together, roommates, and groups to track shared expenses, calculate exact individual contributions, and determine who owes money to whom with minimal bank transactions.

---

## 🌟 Key Highlights

- **Zero-Login Architecture**: No signup, login, password, or user account required. Open and use immediately.
- **Precision Integer Paise Arithmetic**: All financial calculations are computed in integer paise internally (`1 INR = 100 paise`), eliminating floating-point rounding errors.
- **Greedy Debt Simplification Engine**: Minimizes the number of settlement transactions using an optimized min-cash-flow greedy algorithm.
- **Three Dynamic Splitting Methods**:
  1. **Equal Split (`=`)**: Even division with fair 1-paisa remainder distribution.
  2. **Unequal Split (`₹`)**: Custom amounts per member with real-time balance validation.
  3. **Percentage Split (`%`)**: Exact percentages with 100% total validation.
- **Shareable Group Links**: Instant access via group links (`/#group=grp_goa_trip_2026`).
- **Reports & Analytics**: Recharts visualizations for category distribution, member spending vs shares, daily timelines, and CSV / Print-ready PDF exports.
- **One-Click Demo Data**: Preloaded with a realistic Goa Road Trip featuring Dalip, Rahul, Aman, and Krish.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide React, Recharts, Framer Motion, Sonner |
| **Backend** | Node.js, Express.js, Mongoose, UUID, Morgan, CORS, Dotenv |
| **Database** | MongoDB with Mongoose (with seamless local persistent JSON fallback adapter) |
| **Design Direction** | Modern Fintech SaaS, Indigo/Purple accents (`#4F46E5`), Soft Shadows, Rounded-2xl Cards |

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+)
- npm (v9+)
- *(Optional)* MongoDB running locally on `mongodb://127.0.0.1:27017/splitmate` or MongoDB Atlas URI in `.env`. If not installed, SplitMate automatically switches to its built-in persistent disk JSON store with identical Mongoose semantics!

---

### Installation & Execution

#### 1. Backend Server
```bash
cd backend
npm install
node src/server.js
```
The backend starts at `http://localhost:5000`. It automatically connects to MongoDB (or local storage fallback) and seeds the demo data on the first run.

#### 2. Frontend Application
In a separate terminal window:
```bash
cd frontend
npm install
npm run dev
```
The frontend starts at `http://localhost:5173`. Open your browser and start splitting bills immediately!

---

## 🧮 Smart Settlement Example

SplitMate includes the exact test scenario from the requirements:

### Group: *Goa Road Trip & Beach Villa*
- **Dalip**: Paid ₹2,000 for Candolim Villa (25% share = ₹1,000) ➔ **Receives ₹1,000**
- **Rahul**: Paid ₹1,200 for Seafood Dinner (25% share = ₹1,000) ➔ **Receives ₹200**
- **Aman**: Paid ₹800 for SUV Diesel (25% share = ₹1,000) ➔ **Owes ₹200**
- **Krish**: Paid ₹0 (25% share = ₹1,000) ➔ **Owes ₹1,000**

### Suggested Greedy Settlement:
1. **Aman pays Rahul ₹200** (Direct 1-to-1 match resolved)
2. **Krish pays Dalip ₹1,000** (Direct 1-to-1 match resolved)

Total debts squared away in **only 2 simple transfers** instead of 6 convoluted payments!

---

## 📡 REST API Endpoints

### Groups
- `POST /api/groups` — Create group (name, destination, dates, currency, members)
- `GET /api/groups` — List all groups with summary stats
- `GET /api/groups/:id` — Get detailed group stats and member balances
- `PUT /api/groups/:id` — Update group metadata and members
- `DELETE /api/groups/:id` — Delete group and associated records
- `DELETE /api/groups/:id/clear` — Clear group expenses & settlements while keeping members

### Members
- `POST /api/groups/:id/members` — Add member to group
- `DELETE /api/groups/:id/members/:memberId` — Remove member (if no active bills)

### Expenses
- `POST /api/groups/:id/expenses` — Create expense (equal, unequal, or percentage split)
- `GET /api/groups/:id/expenses` — Filtered & searchable expense list
- `GET /api/expenses` — Global expense history across all groups
- `GET /api/expenses/:expenseId` — Get single expense
- `PUT /api/expenses/:expenseId` — Update expense and recompute splits
- `DELETE /api/expenses/:expenseId` — Delete expense and recalculate balances

### Balances & Settlements
- `GET /api/groups/:id/balances` — Member net balances in INR & paise
- `GET /api/groups/:id/settlements` — Suggested min-cash-flow plan + settlement history
- `POST /api/groups/:id/settlements` — Mark a transaction as settled
- `PATCH /api/settlements/:settlementId` — Update settlement status
- `DELETE /api/settlements/:settlementId` — Rollback / delete settlement

### Reports & Dashboard
- `GET /api/groups/:id/reports` — Comprehensive category, member, and daily timeline reports
- `GET /api/dashboard/stats` — Global multi-group metrics for landing dashboard
- `POST /api/seed` — Reload or reset sample demo groups

---

## 📄 License
MIT License. Built for seamless group finances.
