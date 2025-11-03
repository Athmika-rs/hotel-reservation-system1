# Hotel Reservation System

A full-stack hotel reservation system with MySQL database, Node.js/Express backend, and modern frontend UI.

## Features

- **Admin Dashboard**: View customer details and all reservations
- **Customer Dashboard**: Browse hotels, book rooms, and make payments
- **Modern UI**: Responsive design with hotel images
- **MySQL Database**: Complete schema with foreign keys

## Database Setup

1. Open MySQL Workbench
2. Run the SQL script: `database/schema.sql`
3. This will create:
   - Database: `hotel_reservation_system`
   - Tables: hotel, customer, room, reservation, payment, admin
   - Sample data including hotels and rooms

## Backend Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (copy from `.env.example`):
```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=hotel_reservation_system
JWT_SECRET=your-secret-key
```

3. Start the server:
```bash
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=hotel_reservation_system
JWT_SECRET=your-secret-key
```

Or for development with auto-reload:
```bash
npm run dev
```

## Frontend

The frontend is served from the `public` directory. Access the application at:
- `http://localhost:3000` - Welcome page
- Admin login: username `admin`, password `admin`
- Customer registration/login through the customer portal

## Project Structure

```
├── database/
│   └── schema.sql          # MySQL database schema
├── public/                 # Frontend files
│   ├── index.html         # Welcome page
│   ├── admin-login.html   # Admin login
│   ├── admin-dashboard.html
│   ├── customer-login.html
│   ├── customer-dashboard.html
│   ├── styles.css         # Global styles
│   ├── admin-login.js
│   ├── admin-dashboard.js
│   ├── customer-login.js
│   └── customer-dashboard.js
├── server.js              # Express server
├── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/admin/login` - Admin login
- `POST /api/customer/login` - Customer login
- `POST /api/customer/register` - Customer registration

### Hotels & Rooms
- `GET /api/hotels` - Get all hotels
- `GET /api/hotels/:id` - Get hotel by ID
- `GET /api/hotels/:hotelId/rooms` - Get available rooms for hotel

### Reservations
- `POST /api/reservations` - Create reservation (requires auth)
- `GET /api/reservations/customer` - Get customer reservations (requires auth)

### Payments
- `POST /api/payments` - Create payment (requires auth)

### Admin
- `GET /api/admin/customers` - Get all customers (admin only)
- `GET /api/admin/reservations` - Get all reservations (admin only)

## Database Schema

### Hotel
- hotel_id (PK)
- hotel_name
- location
- description
- image_url

### Customer
- customer_id (PK)
- name
- email
- phone_number
- password

### Room
- room_id (PK)
- hotel_id (FK → hotel)
- room_type
- price
- availability_status
- room_number

### Reservation
- reservation_id (PK)
- customer_id (FK → customer)
- room_id (FK → room)
- check_in
- check_out
- reservation_status
- total_amount

### Payment
- payment_id (PK)
- reservation_id (FK → reservation)
- payment_date
- payment_method
- payment_status
- amount

## Default Credentials

- **Admin**: username: `admin`, password: `admin`
- **Customer**: Register a new account through the customer portal

## Technologies Used

- Backend: Node.js, Express.js, MySQL2
- Frontend: HTML5, CSS3, JavaScript (Vanilla)
- Database: MySQL
- Authentication: JWT, bcryptjs




