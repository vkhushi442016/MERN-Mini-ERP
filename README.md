# Shree Traders – MERN Mini ERP

A Mini Enterprise Resource Planning (ERP) application built using the MERN stack to manage customers, products, sales orders, inventory, invoices, and business reports.

## Features

### 1. Authentication and Role-Based Access

- JWT-based authentication.
- Secure password hashing.
- Two user roles: Admin and Sales.
- Protected frontend routes and backend APIs.
- Role-based authorization.

### 2. Customer Management

- Create, view, update, and delete customers.
- Store customer name, phone, email, billing address, state, and GSTIN.
- Search customers by name and phone.
- Server-side pagination.
- GSTIN validation.

### 3. Product Management

- Create and manage products.
- Unique SKU validation.
- Supported units: Pcs, Kg, and Box.
- GST rates: 0%, 5%, 12%, 18%, and 28%.
- Opening stock and reorder-level management.
- Current stock tracking.
- Stock cannot be modified directly through product updates.

### 4. Sales Order Management

- Create sales orders with multiple products.
- Automatically calculate item totals and GST.
- Support for Draft, Confirmed, Invoiced, and Cancelled statuses.
- Automatically generate sales order numbers.
- Prevent confirmation when sufficient stock is unavailable.
- Admin can cancel confirmed orders.
- Restore inventory when a confirmed order is cancelled.
- Prevent modification or cancellation of invoiced orders.

### 5. GST Calculation

- Intra-state transactions: CGST + SGST.
- Inter-state transactions: IGST.
- Automatic tax calculation based on customer and seller states.

### 6. Inventory Management

- Maintain stock movement history.
- Record opening stock, sales, and reversal movements.
- Track quantity in, quantity out, and running balance.
- Link inventory movements to sales orders.
- Use MongoDB transactions for stock-related operations.

### 7. Invoice Management

- Generate invoices from confirmed sales orders.
- Automatically generate invoice numbers.
- Display seller and customer information.
- Display product descriptions, quantities, prices, and GST breakdown.
- Calculate grand total and amount in words.
- Print invoices using the browser's print functionality.

### 8. Dashboard

- Current-month sales summary.
- Total invoice count.
- Sales order counts by status.
- Top five products by quantity sold.
- Low-stock product overview.

## Technology Stack

### Frontend

- React.js
- Vite
- React Router DOM
- Axios
- Tailwind CSS
- Lucide React

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- Zod validation

### Database

- MongoDB

## Project Structure

```text
MERN-Mini-ERP/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   ├── .env.example
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB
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

Create a `.env` file using `.env.example` as a reference.

Configure the following environment variables:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_replica_set_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Make sure MongoDB is configured as a replica set because the application uses database transactions.

Start the backend using the development script configured in `package.json`.

```bash
npm run dev
```

Backend default URL:

```text
http://localhost:5000
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## User Roles

| Feature                 | Admin | Sales |
| ----------------------- | ----- | ----- |
| View customers          | Yes   | Yes   |
| Create customers        | Yes   | Yes   |
| Update customers        | Yes   | Yes   |
| Delete customers        | Yes   | No    |
| View products           | Yes   | Yes   |
| Create products         | Yes   | No    |
| Update products         | Yes   | No    |
| Delete products         | Yes   | No    |
| Create sales orders     | Yes   | Yes   |
| Confirm sales orders    | Yes   | Yes   |
| Cancel confirmed orders | Yes   | No    |
| Generate invoices       | Yes   | Yes   |
| View dashboard          | Yes   | Yes   |

## Main API Modules

All API endpoints are prefixed with:

```text
/api
```

| Module         | Endpoint        |
| -------------- | --------------- |
| Authentication | `/auth`         |
| Customers      | `/customers`    |
| Products       | `/products`     |
| Sales Orders   | `/sales-orders` |
| Invoices       | `/invoices`     |
| Dashboard      | `/dashboard`    |

Protected endpoints require a valid JWT token.

## Important Business Workflows

### Sales Order Workflow

```text
Create Sales Order
       ↓
     Draft
       ↓
Confirm Sales Order
       ↓
Deduct Product Stock
       ↓
     Confirmed
       ↓
 Generate Invoice
       ↓
    Invoiced
```

### Cancellation Workflow

```text
Confirmed Sales Order
        ↓
Admin Cancels Order
        ↓
Restore Product Stock
        ↓
Create Reversal Ledger Entry
        ↓
     Cancelled
```

### Inventory Workflow

Every stock operation is recorded in the inventory ledger. Stock updates are performed through controlled inventory operations rather than direct product edits.

## Security and Validation

- JWT authentication.
- Role-based access control.
- Password hashing.
- Zod request validation.
- Centralized error handling.
- MongoDB schema validation.
- Unique SKU enforcement.
- Stock availability checks.
- Transaction-based inventory operations.

## Important Notes

- Never commit `.env` files or production secrets.
- Configure actual seller business details and GSTIN before using invoices for real transactions.
- Invoice printing currently uses browser print functionality.
- Use a MongoDB replica set for transaction support.

## Future Improvements

- Automated backend and frontend testing.
- PDF invoice download.
- Excel reports and exports.
- Swagger API documentation.
- Docker deployment.
- Audit logs.
- Production deployment.

## Author

**Khushi Verma**

MERN Stack Developer

---

**Project:** Shree Traders – Mini ERP
**Stack:** MongoDB, Express.js, React.js, Node.js
