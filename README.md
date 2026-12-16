# Shree Traders – MERN Mini ERP

A Mini Enterprise Resource Planning (ERP) application built using the MERN stack to manage customers, products, sales orders, inventory, invoices, and business reports.

## Live Demo

- **Frontend:** https://shree-traders-erp-frontend.vercel.app/login
- **Backend:** https://shree-traders-erp-backend.onrender.com/
- **Database:** MongoDB Atlas

## Features

### 1. Authentication and Role-Based Access
- JWT-based authentication.
- Secure password hashing.
- Admin and Sales roles.
- Protected frontend routes and backend APIs.
- Role-based authorization.

### 2. Customer Management
- Create, view, update, and delete customers.
- Store customer name, phone, email, billing address, state, and GSTIN.
- Search by customer name and phone.
- Server-side pagination.
- GSTIN format validation.

### 3. Product Management
- Create and manage products.
- Unique SKU validation.
- Supported units: Pcs, Kg, and Box.
- GST rates: 0%, 5%, 12%, 18%, and 28%.
- Opening stock and reorder-level management.
- Current stock tracking.
- Current stock cannot be modified directly through product updates.

### 4. Sales Order Management
- Create sales orders with multiple products.
- Automatically calculate item totals and GST.
- Draft, Confirmed, Invoiced, and Cancelled statuses.
- Automatic sales order number generation.
- Prevent confirmation when sufficient stock is unavailable.
- Admin-only cancellation of confirmed orders.
- Restore inventory when a confirmed order is cancelled.
- Prevent modification or cancellation of invoiced orders.

### 5. GST Calculation
- Intra-state transactions: CGST + SGST.
- Inter-state transactions: IGST.
- Tax calculation based on the seller's and customer's states.

### 6. Inventory Management
- Maintain stock movement history.
- Record opening stock, sales, and reversal movements.
- Track quantity in, quantity out, and running balance.
- Link inventory movements to sales orders.
- MongoDB transactions for stock-related operations.

### 7. Invoice Management
- Generate invoices from confirmed sales orders.
- Automatic invoice number generation.
- Display seller and customer information.
- Display product descriptions, quantities, prices, and GST breakdown.
- Calculate grand total and amount in words.
- Print invoices using browser print functionality.

### 8. Dashboard
- Current-month sales summary.
- Invoice count.
- Sales order counts by status.
- Top five products by quantity sold.
- Low-stock product overview.

## Technology Stack

**Frontend**
- React.js and Vite
- React Router DOM
- Axios
- Tailwind CSS
- Lucide React

**Backend**
- Node.js
- Express.js
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- Zod validation

**Database**
- MongoDB Atlas / MongoDB Replica Set

## Project Structure

```text
MERN-Mini-ERP/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
└── README.md
```

## Installation and Local Setup

### Prerequisites

- Node.js and npm
- MongoDB configured as a replica set
- Git

### 1. Clone the repository

```bash
git clone https://github.com/vkhushi442016/MERN-Mini-ERP.git
cd MERN-Mini-ERP
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory using `.env.example` as a reference.

Configure the following variables:

```env
NODE_ENV=development
PORT=5000

MONGO_URI=mongodb://127.0.0.1:27017/shree_traders_erp?replicaSet=rs0

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d

SEED_ADMIN_NAME=Admin
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=your_admin_demo_password

SEED_SALES_NAME=Sales User
SEED_SALES_EMAIL=sales@example.com
SEED_SALES_PASSWORD=your_sales_demo_password
```

**Environment variable explanation:**

| Variable | Purpose |
|---|---|
| NODE_ENV | Application environment |
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret used to sign JWT tokens |
| JWT_EXPIRES_IN | JWT token expiration |
| SEED_ADMIN_NAME | Seed Admin user's name |
| SEED_ADMIN_EMAIL | Seed Admin user's email |
| SEED_ADMIN_PASSWORD | Seed Admin user's password |
| SEED_SALES_NAME | Seed Sales user's name |
| SEED_SALES_EMAIL | Seed Sales user's email |
| SEED_SALES_PASSWORD | Seed Sales user's password |

MongoDB must support transactions because stock operations use MongoDB transactions. A replica set is required, including for local development.

Start the backend:

```bash
npm run dev
```

Backend default URL:

```text
http://localhost:5000
```

### 3. Seed demo data

After configuring the backend `.env`, run:

```bash
npm run seed
```

The seed script creates:
- 1 Admin user.
- 1 Sales user.
- 5 sample customers.
- 10 sample products.

Existing users, customers, and products are skipped to prevent duplicate records.

The seed script uses the `MONGO_URI` configured in the backend `.env`. Make sure it points to the intended database before running the command.

### 4. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite.

## Demo Login Credentials

Use the demo credentials configured through the backend seed environment variables.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | Configure using `SEED_ADMIN_PASSWORD` |
| Sales | `sales@example.com` | Configure using `SEED_SALES_PASSWORD` |

**For the reviewer:** Replace the example emails and password instructions above with the actual demo login credentials configured in the deployed database. Do not publish production secrets or reuse personal passwords.

## User Roles and Permissions

| Feature | Admin | Sales |
|---|---|---|
| View customers | Yes | Yes |
| Create customers | Yes | Yes |
| Update customers | Yes | Yes |
| Delete customers | Yes | No |
| View products | Yes | Yes |
| Create products | Yes | No |
| Update products | Yes | No |
| Delete products | Yes | No |
| Create sales orders | Yes | Yes |
| Confirm sales orders | Yes | Yes |
| Cancel confirmed orders | Yes | No |
| Generate invoices | Yes | Yes |
| View dashboard | Yes | Yes |

## Main API Modules

All API endpoints are prefixed with `/api`.

| Module | Endpoint |
|---|---|
| Authentication | `/auth` |
| Customers | `/customers` |
| Products | `/products` |
| Sales Orders | `/sales-orders` |
| Invoices | `/invoices` |
| Dashboard | `/dashboard` |

Protected endpoints require a valid JWT token.

## Important Business Workflows

### Sales Order Workflow

```text
Create Sales Order
       |
       v
     Draft
       |
       v
Confirm Sales Order
       |
       v
Deduct Product Stock
       |
       v
   Confirmed
       |
       v
 Generate Invoice
       |
       v
    Invoiced
```

### Cancellation Workflow

```text
Confirmed Sales Order
        |
        v
Admin Cancels Order
        |
        v
Restore Product Stock
        |
        v
Create Reversal Ledger Entry
        |
        v
     Cancelled
```

### Inventory Workflow

Every stock operation is recorded in the inventory ledger. Stock changes are performed through controlled inventory operations rather than direct product edits.

## Security and Validation

- JWT authentication.
- Role-based access control.
- Password hashing.
- Zod request validation.
- Centralized error handling.
- Mongoose schema validation.
- Unique SKU enforcement.
- Stock availability checks.
- Transaction-based inventory operations.

## Assumptions and Business Rules

- The seller is based in Madhya Pradesh. The seller's configured state is used for GST calculations.
- Customers in the same state are charged CGST and SGST; customers in other states are charged IGST.
- Product current stock is initialized from opening stock.
- Product stock is changed only through inventory operations.
- Confirming an order deducts stock.
- Cancelling a confirmed order restores stock and creates a reversal ledger entry.
- Only Admin users can cancel confirmed orders.
- Invoiced orders cannot be modified or cancelled.
- Seed records are sample development/demo data and do not represent verified business registrations.
- MongoDB transactions require a replica set.

## Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

Production environment variables are configured in the respective hosting platforms. The frontend uses `VITE_API_URL` to communicate with the deployed backend.

## Future Improvements

- Automated backend and frontend testing.
- PDF invoice download.
- Excel reports and exports.
- Swagger API documentation.
- Docker-based deployment.
- Audit logs and detailed activity tracking.
- Improved invoice layout and reporting features.

## Author

**Khushi Verma**

MERN Stack Developer

**GitHub:** https://github.com/vkhushi442016/MERN-Mini-ERP

**Project:** Shree Traders – Mini ERP  
**Stack:** MongoDB, Express.js, React.js, Node.js
