# Tennis Lesson Tracker

A full-stack web application for tracking private tennis and pickleball lessons, built with React, Node.js, and PostgreSQL.

## Features

### Core Features
- **Client Management**: Track client information including name, contact, skill level, goals, and notes
- **Lesson Scheduling**: Schedule lessons with date/time, location/court, and lesson type (tennis/pickleball)
- **Package Management**: Create lesson packages (e.g., 10-packs) with pricing and credit tracking
- **Payment Tracking**: Record payments with status (paid/unpaid), payment method, and receipt notes
- **Session Notes**: Document drills, focus areas, and next session plans for each lesson
- **Dashboard**: Overview of key metrics and upcoming lessons

## Tech Stack

- **Frontend**: React with Vite
- **Backend**: Node.js with Express
- **Database**: PostgreSQL
- **API**: RESTful API

## Project Structure

```
tennis-lesson-tracker/
├── backend/
│   ├── config/
│   │   └── database.js          # PostgreSQL connection
│   ├── routes/
│   │   ├── clients.js           # Client endpoints
│   │   ├── lessons.js           # Lesson endpoints
│   │   ├── packages.js          # Package endpoints
│   │   └── payments.js          # Payment endpoints
│   ├── scripts/
│   │   └── initDatabase.js      # Database initialization script
│   ├── .env.example             # Environment variables template
│   ├── package.json
│   └── server.js                # Express server
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx    # Dashboard view
│   │   │   ├── Clients.jsx      # Client management
│   │   │   ├── Lessons.jsx      # Lesson scheduling
│   │   │   ├── Packages.jsx     # Package management
│   │   │   └── Payments.jsx     # Payment tracking
│   │   ├── services/
│   │   │   └── api.js           # API client
│   │   ├── App.jsx              # Main app component
│   │   ├── App.css              # App styles
│   │   ├── index.css            # Global styles
│   │   └── main.jsx             # Entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── package.json                  # Root package with scripts
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### 1. Clone and Install Dependencies

```bash
# Navigate to the project directory
cd tennis-lesson-tracker

# Install all dependencies (backend + frontend)
npm run install-all
```

### 2. Configure PostgreSQL Database

1. Create a PostgreSQL database:
```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE tennis_tracker;

# Exit psql
\q
```

2. Configure backend environment variables:
```bash
cd backend
cp .env.example .env
```

3. Edit `backend/.env` with your database credentials:
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=tennis_tracker
DB_USER=postgres
DB_PASSWORD=your_password_here
```

### 3. Initialize Database Tables

```bash
# From the backend directory
cd backend
npm run init-db
```

This will create the following tables:
- `clients` - Client information
- `packages` - Lesson packages
- `lessons` - Scheduled lessons
- `payments` - Payment records

### 4. Start the Application

#### Option 1: Run Both Servers Concurrently (Recommended)
```bash
# From the root directory
npm run dev
```

This starts:
- Backend API on http://localhost:5000
- Frontend on http://localhost:3000

#### Option 2: Run Servers Separately

Terminal 1 (Backend):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

## Usage

1. **Add Clients**: Navigate to the Clients page and add your students
2. **Create Packages**: Create lesson packages for clients (e.g., 10-pack for $500)
3. **Schedule Lessons**: Schedule lessons and optionally link them to packages
4. **Record Payments**: Track payments for packages with different payment methods
5. **Track Progress**: Add session notes including drills, focus areas, and next session plans
6. **Monitor Dashboard**: View key metrics and upcoming lessons at a glance

## API Endpoints

### Clients
- `GET /api/clients` - Get all clients
- `GET /api/clients/:id` - Get single client
- `POST /api/clients` - Create client
- `PUT /api/clients/:id` - Update client
- `DELETE /api/clients/:id` - Delete client

### Packages
- `GET /api/packages` - Get all packages
- `GET /api/packages/:id` - Get single package
- `GET /api/packages/client/:clientId` - Get packages by client
- `POST /api/packages` - Create package
- `PUT /api/packages/:id` - Update package
- `POST /api/packages/:id/decrement` - Decrement package credits
- `DELETE /api/packages/:id` - Delete package

### Lessons
- `GET /api/lessons` - Get all lessons
- `GET /api/lessons/:id` - Get single lesson
- `GET /api/lessons/client/:clientId` - Get lessons by client
- `POST /api/lessons` - Create lesson
- `PUT /api/lessons/:id` - Update lesson
- `DELETE /api/lessons/:id` - Delete lesson

### Payments
- `GET /api/payments` - Get all payments
- `GET /api/payments/:id` - Get single payment
- `GET /api/payments/package/:packageId` - Get payments by package
- `POST /api/payments` - Create payment
- `PUT /api/payments/:id` - Update payment
- `DELETE /api/payments/:id` - Delete payment

## Database Schema

### Clients Table
- `id` (serial, primary key)
- `name` (varchar, required)
- `email` (varchar)
- `phone` (varchar)
- `level` (varchar)
- `goals` (text)
- `notes` (text)
- `created_at`, `updated_at` (timestamp)

### Packages Table
- `id` (serial, primary key)
- `client_id` (integer, foreign key)
- `package_size` (integer, required)
- `price` (decimal, required)
- `remaining_credits` (integer, required)
- `purchased_date` (timestamp)
- `notes` (text)

### Lessons Table
- `id` (serial, primary key)
- `client_id` (integer, foreign key)
- `package_id` (integer, foreign key)
- `lesson_date` (timestamp, required)
- `location` (varchar)
- `court` (varchar)
- `lesson_type` (varchar, default: 'tennis')
- `drills` (text)
- `focus_areas` (text)
- `next_session_plan` (text)
- `status` (varchar, default: 'scheduled')
- `created_at` (timestamp)

### Payments Table
- `id` (serial, primary key)
- `package_id` (integer, foreign key)
- `amount` (decimal, required)
- `payment_date` (timestamp)
- `payment_method` (varchar)
- `status` (varchar, default: 'unpaid')
- `receipt_note` (text)

## Features in Detail

### Automatic Credit Management
- When a lesson is marked as "completed", credits are automatically decremented from the linked package
- When a lesson is deleted or status changed from "completed", credits are restored

### Package Tracking
- Track remaining credits for each package
- Visual indicators for depleted packages
- Filter packages by client

### Payment Methods
Supported payment methods:
- Cash
- Check
- Credit Card
- Debit Card
- Venmo
- PayPal
- Zelle
- Other

## Future Enhancements (Nice to Have)

- **Automated Reminders**: Email/SMS reminders for upcoming lessons
- **Advanced Dashboard**: Analytics, revenue tracking, and trends
- **Calendar View**: Visual calendar for lesson scheduling
- **Client Portal**: Allow clients to view their schedule and package credits
- **Multi-coach Support**: Support for multiple coaches/instructors
- **Reporting**: Generate reports for income, attendance, etc.

## Development

### Backend Development
```bash
cd backend
npm run dev  # Runs with nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm run dev  # Runs Vite dev server with hot reload
```

### Build for Production

Frontend:
```bash
cd frontend
npm run build
```

## License

ISC

## Support

For issues or questions, please create an issue in the project repository.
