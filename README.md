
# Sweety Glucose Tracker

Sweety Glucose Tracker is a full-stack web application that allows users to record, manage, and analyze their daily blood glucose readings.

## Tech Stack

- Frontend: React, Vite, CSS
- Backend: Node.js, Express.js
- Database: PostgreSQL
- Authentication: JWT and bcrypt
- Charts: Recharts
- PDF Reports: jsPDF

## Features

- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Add, view, edit, and delete glucose readings
- User-specific glucose data
- Prevention of duplicate date and slot readings
- Glucose value validation between 40 and 600 mg/dL
- Future date validation
- Daily glucose reports
- Month-to-date reports
- Previous monthly reports
- Glucose history charts
- PDF report download

## Project Structure

```text
sweety-glucose-tracker/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
├── server/
│   ├── config/
│   ├── middleware/
│   ├── routes/
│   ├── server.js
│   ├── seed.js
│   └── package.json
├── .gitignore
└── README.md
```

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Pushpa302002/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the server folder using `.env.example` as a reference.

Configure your PostgreSQL database connection, JWT secret, and server port.

Never commit your actual `.env` file.

### 4. Database setup

### 4. Database setup

Create a PostgreSQL database named `sweety_db`.

Run the following command from the project root:

```bash
psql -U postgres -p 5433 -d sweety_db -f server/schema.sql
```

PostgreSQL port: `5433`

The schema creates:

- `users` table
- `glucose_readings` table
- Unique date and slot constraint
- Glucose value and slot validation constraints

### 5. Run the backend

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 6. Install and run the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Demo Account

To insert sample data, run:

```bash
cd server
npm run seed
```

Demo credentials:

- Email: demo@example.com
- Password: Demo@123

The seed script inserts 12 sample glucose readings and prevents duplicate sample records.

## Glucose Reading Slots

Users can add a maximum of four readings per day:

- Morning fasting
- After breakfast
- After lunch
- After dinner

## Reports

### Daily Report

Displays readings, highest value, lowest value, average glucose, and total readings for the selected date.

### Month-to-Date Report

Displays glucose statistics from the first day of the selected month through the selected date.

### Monthly Report

Displays glucose statistics for the entire previous month.

Average glucose values are rounded to one decimal place.

## Validation

- Glucose values must be whole numbers.
- Allowed glucose range: 40–600 mg/dL.
- Future dates are not allowed.
- Duplicate date and slot entries are rejected.
- Users can access only their own readings.

## Testing

The application can be manually tested using the demo account.

Suggested test cases:

- User signup and login
- Adding valid glucose readings
- Duplicate reading rejection
- Future date rejection
- Invalid glucose value rejection
- Editing readings
- Deleting readings
- Generating reports

## Assumptions

- Glucose readings are measured in mg/dL.
- Each user can record only one reading per slot per day.
- Monthly reports refer to the previous calendar month.

## Future Improvements

- Automated backend and frontend tests
- API pagination
- Docker support
- Reminder notifications
- Improved mobile responsiveness
- Doctor access to patient reports
