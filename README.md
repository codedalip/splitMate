# SplitMate – Smart Group Expense Management Platform

**SplitMate** is a full-stack group expense management and debt settlement web application designed for friends, trips, and roommates to track shared bills, calculate exact individual contributions, and settle up with minimal transfers.

---

## Key Highlights

- **Zero-Login Architecture**: No signup, login, password, or user account required. Open and use immediately.
- **Precision Integer Paise Arithmetic**: All financial calculations are computed in integer paise internally (`1 INR = 100 paise`), eliminating floating-point rounding errors.
- **Greedy Debt Simplification Engine**: Minimizes the number of settlement transactions using an optimized min-cash-flow greedy algorithm.
- **Three Dynamic Splitting Methods**:
  1. **Equal Split (`=`)**: Even division with fair 1-paisa remainder distribution.
  2. **Unequal Split (`₹`)**: Custom exact amounts per member with real-time validation.
  3. **Percentage Split (`%`)**: Exact percentages with 100% total validation.
- **Shareable Group Links**: Instant access via group links (`/#/group/<group_id>/overview`).

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide React, Framer Motion, Sonner |
| **Backend** | Node.js, Express.js, Mongoose, UUID, Morgan, CORS, Dotenv |
| **Database** | MongoDB with Mongoose (with automatic local persistent JSON fallback) |
| **Theme** | Pure Black / Obsidian (`#000000`, `#080808`, `#111111`), Electric Blue (`#1E6EF3`), White & Gray |

---

## Quick Start Guide

### Prerequisites
- Node.js (v18+)
- npm (v9+)
- *(Optional)* MongoDB running locally on `mongodb://127.0.0.1:27017/splitmate` or a MongoDB Atlas URI in `backend/.env`. If not installed, SplitMate automatically uses a persistent local JSON store (`backend/data/db.json`).

### Local Installation & Execution

#### 1. Backend Server
```bash
cd backend
npm install
node src/server.js
```
The backend starts at `http://localhost:5000`.

#### 2. Frontend Application
In a separate terminal window:
```bash
cd frontend
npm install
npm run dev
```
The frontend starts at `http://localhost:5173`.

---

## Deployment

### Single-Service Deployment (Render / Railway)
1. Connect this GitHub repository as a **Web Service**.
2. Set **Build Command** to `npm run build`
3. Set **Start Command** to `npm start`
4. Add environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-mongodb-atlas-connection-string>`

### Split Deployment (Backend on Render + Frontend on Vercel)
- **Backend**: Root Directory `backend`, Build `npm install`, Start `node src/server.js`, Env Var `MONGODB_URI`.
- **Frontend**: Root Directory `frontend`, Build `npm run build`, Output `dist`, Env Var `VITE_API_URL=https://your-backend-url`.

---

## Smart Settlement Example

### Group: *Goa Road Trip & Beach Villa*
- **Dalip**: Paid ₹2,000 for Candolim Villa (25% share = ₹1,000) -> **Receives ₹1,000**
- **Rahul**: Paid ₹1,200 for Seafood Dinner (25% share = ₹1,000) -> **Receives ₹200**
- **Aman**: Paid ₹800 for SUV Diesel (25% share = ₹1,000) -> **Owes ₹200**
- **Krish**: Paid ₹0 (25% share = ₹1,000) -> **Owes ₹1,000**

### Suggested Greedy Settlement:
1. **Aman pays Rahul ₹200**
2. **Krish pays Dalip ₹1,000**

Total debts squared away in **2 transfers** instead of 6.

---

## REST API Endpoints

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
- `GET /api/groups/:id/reports` — Category, member, and daily timeline reports
- `GET /api/dashboard/stats` — Global multi-group metrics

---

## License
MIT License. Built for seamless group finances.
