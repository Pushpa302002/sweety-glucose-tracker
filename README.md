# Sweety Glucose Tracker

A full-stack web application that allows users to securely track, manage, and analyze their daily blood glucose readings.

The application helps users monitor their glucose levels through daily, month-to-date, and monthly reports, interactive charts, and downloadable PDF reports.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- React Router DOM
- Recharts
- jsPDF

### Backend
- Node.js
- Express.js
- PostgreSQL
- JSON Web Token (JWT)
- bcrypt
- dotenv
- CORS

## Features

### 1. User Authentication
- User registration with name, email, and password.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected application routes.
- Users can access only their own glucose readings.

### 2. Glucose Reading Management
Users can:
- Add glucose readings.
- View all readings.
- Edit existing readings.
- Delete readings.
- Track readings by date and time slot.

Available time slots:
- Morning fasting
- After breakfast
- After lunch
- After dinner

### 3. Input Validation
- Glucose values must be whole numbers.
- Allowed glucose range is 40 to 600.
- Future dates are not allowed.
- Maximum four readings per day.
- Duplicate readings for the same date and time slot are not allowed.
- Invalid dates and time slots are rejected.
- Clear validation error messages are displayed.

### 4. Reports

#### Daily Report
Displays:
- Highest glucose value.
- Lowest glucose value.
- Average glucose value.
- Total number of readings.
- Slot-wise glucose readings.

#### Month-to-Date Report
Displays statistics from the first day of the selected month to the selected date.

#### Monthly Report
Displays statistics for the entire previous month.

Average glucose values are rounded to one decimal place.

### 5. Additional Features
- Interactive glucose charts.
- Reading history.
- Date-based filtering.
- Downloadable PDF reports.
- Friendly messages when no readings are available.
- Automated validation tests.

## Project Structure

```text
sweety-glucose-tracker/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── AddReading.jsx
│   │   │   ├── Readings.jsx
│   │   │   └── Reports.jsx
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── readings.js
│   │   └── reports.js
│   ├── utils/
│   │   └── validation.js
│   ├── tests/
│   │   └── validation.test.js
│   ├── server.js
│   ├── schema.sql
│   ├── seed.js
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## Prerequisites

Install the following software:

- Node.js 18 or later
- npm
- PostgreSQL
- pgAdmin 4
- Git

## Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/Pushpa302002/sweety-glucose-tracker.git
```

Navigate to the project directory:

```bash
cd sweety-glucose-tracker
```

### Step 2: Database Setup

1. Open pgAdmin 4.
2. Connect to your PostgreSQL server.
3. Create a database named:

```text
sweety_db
```

4. Open the Query Tool for `sweety_db`.
5. Open the `server/schema.sql` file.
6. Execute the SQL script using F5.

The script creates the following tables:

- users
- glucose_readings

The database enforces a unique combination of:

- user_id
- reading_date
- slot

This prevents duplicate readings for the same user, date, and time slot.

### Step 3: Backend Setup

Navigate to the server directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` as a reference.

Example configuration:

```env
PORT=5000
DB_USER=your_database_username
DB_HOST=localhost
DB_NAME=sweety_db
DB_PASSWORD=your_database_password
DB_PORT=5433
JWT_SECRET=your_secret_key
```

Replace the placeholder values with your local database credentials.

### Step 4: Run the Backend

```bash
npm start
```

The backend server runs at:

```text
http://localhost:5000
```

### Step 5: Frontend Setup

Open another terminal and navigate to the client directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Open the URL displayed in the terminal, normally:

```text
http://localhost:5173
```

## Demo Account and Sample Data

The project includes a seed script that creates a demo user and sample glucose readings.

From the server directory, run:

```bash
npm run seed
```

Demo login credentials:

```text
Email: demo@example.com
Password: Demo@123
```

The seed script inserts sample readings for multiple dates and time slots.

Existing sample readings are not duplicated when the seed script is executed again.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/signup | Register a user |
| POST | /api/auth/login | Login a user |

### Glucose Readings

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/readings/add | Add a reading |
| GET | /api/readings/all | Get all user readings |
| GET | /api/readings/:id | Get a specific reading |
| PUT | /api/readings/:id | Update a reading |
| PATCH | /api/readings/:id/glucose | Update glucose value |
| DELETE | /api/readings/:id | Delete a reading |

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/reports/assignment?date=YYYY-MM-DD | Get daily, month-to-date and monthly reports |

Protected endpoints require a JWT token.

```text
Authorization: Bearer <token>
```

## Testing

The application uses the built-in Node.js test runner.

From the server directory, execute:

```bash
npm test
```

The validation tests cover:

- Valid glucose readings.
- Minimum glucose boundary.
- Maximum glucose boundary.
- Values below 40.
- Values above 600.
- Decimal glucose values.
- Empty glucose values.
- Future dates.
- Invalid calendar dates.
- Invalid time slots.
- Valid complete glucose readings.

## Security

- Passwords are hashed using bcrypt.
- JWT authentication protects user-specific endpoints.
- Database queries use parameterized SQL.
- Users can access only their own readings.
- Database credentials and JWT secrets are stored in environment variables.
- Sensitive environment files are excluded from GitHub using `.gitignore`.

## Assumptions

- All glucose readings are measured in mg/dL.
- Each user can enter one reading per time slot per day.
- The selected date determines the reporting period.
- Month-to-date includes the selected date.
- Monthly reports refer to the complete previous calendar month.
- The application is intended for glucose tracking and monitoring, not medical diagnosis.

## Future Improvements

- Server-side pagination.
- Docker deployment.
- Additional API integration tests.
- Doctor and patient roles.
- Redis caching.
- BullMQ background jobs.
- Cloud deployment.
- Advanced glucose trend analysis.

## Author

Developed as a full-stack application using React, Node.js, Express, and PostgreSQL.