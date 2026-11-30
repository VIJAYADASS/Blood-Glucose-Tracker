# Sweety -- Blood Glucose Tracker

A full-stack blood glucose tracking application that allows users to
securely record, manage, and monitor their daily glucose measurements.
It provides daily, month-to-date, and monthly reports with visual
glucose trends.

Built using **React.js, Node.js, Express.js, and PostgreSQL**.

## 1. Features

### User Authentication

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected application routes.
- User-specific data access.

### Glucose Reading Management

- Add daily glucose readings.
- View personal glucose readings.
- Edit and delete readings.
- Four predefined daily time slots.

### Reading Validation

- Glucose value must be an integer between 40 and 600 mg/dL.
- Reading date cannot be in the future.
- Only one reading is allowed per time slot per day.
- Maximum of four readings per day.
- Users can manage only their own readings.

### Glucose Reports

- Daily report.
- Month-to-date report.
- Previous calendar month report.
- Highest, lowest, and average glucose values.
- Total reading count and daily reading details.
- Glucose trend visualizations.
- Friendly empty states when no readings are available.

## 2. Technologies Used

### Frontend

- React.js
- Vite
- Tailwind CSS
- React Router DOM
- JavaScript and Fetch API

### Backend

- Node.js and Express.js
- PostgreSQL and `pg`
- bcrypt
- JSON Web Token (JWT)
- dotenv
- CORS

### Development and Testing

- Visual Studio Code
- Postman
- Git and GitHub

## 3. Project Structure

```text
Blood Glucose/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── readingController.js
│   │   │   └── reportController.js
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── readingRoutes.js
│   │   │   └── reportRoutes.js
│   │   ├── seeds/
│   │   │   └── seed.js
│   │   └── server.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── AddReading.jsx
│   │   │   ├── Readings.jsx
│   │   │   └── Reports.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 4. Prerequisites

Install the following before running the project:

- Node.js
- npm
- PostgreSQL
- Postman (optional, for API testing)

## 5. Installation and Setup

### Step 1: Clone the repository

```bash
git clone <your-repository-url>
cd "Blood Glucose"
```

### Step 2: Install backend dependencies

```bash
cd backend
npm install
```

### Step 3: Configure environment variables

Create a `.env` file inside the `backend` folder. You can use
`.env.example` as a template.

```env
PORT=5001

DB_USER=your_database_user
DB_HOST=localhost
DB_NAME=sweety_db
DB_PASSWORD=your_database_password
DB_PORT=5432

JWT_SECRET=replace_with_a_long_random_secret
```

Update the values for your local PostgreSQL setup. Use a strong, private
JWT secret.

**Important:** Do not commit `.env` or expose database credentials or
JWT secrets. Only commit `.env.example` with placeholder values.

### Step 4: Create the PostgreSQL database and tables

Create the database (the example database name used above is
`sweety_db`) in PostgreSQL:

```sql
CREATE DATABASE sweety_db;
```

Connect to the database:

```bash
psql -U your_database_user -d sweety_db
```

Then create the tables:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE readings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    reading_date DATE NOT NULL,
    time_slot VARCHAR(50) NOT NULL,
    glucose_value INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_daily_slot
        UNIQUE (user_id, reading_date, time_slot),

    CONSTRAINT valid_glucose_value
        CHECK (glucose_value >= 40 AND glucose_value <= 600),

    CONSTRAINT valid_time_slot
        CHECK (
            time_slot IN (
                'Morning (fasting)',
                'After breakfast',
                'After lunch',
                'After dinner'
            )
        )
);
```

These table definitions reflect the schema used by the application.
Create the database and tables before running the backend or seed
script.

To leave the PostgreSQL prompt, enter:

```text
\q
```

### Step 5: Configure the demo data

The backend includes a seed script that creates a demo account and
sample glucose readings.

From the `backend` folder, run:

```bash
npm run seed
```

The seed script reports that it creates a demo user and inserts 12
sample readings.

**Demo login credentials**

- Email: `demo@bloodglucose.com`
- Password: `Demo@12345`

Use these credentials to explore the application. They are for
demonstration and assessment purposes only. Do not use this demo
password for a real account.

### Step 6: Start the backend server

From the `backend` folder:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5001
```

### Step 7: Install and start the frontend

Open a second terminal at the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite development URL shown in the terminal (usually
`http://localhost:5173`) in your browser.

## 6. API Documentation

### Base URL

```text
http://localhost:5001
```

### Authentication APIs

Method Endpoint Description

---

POST `/api/auth/signup` Register a new user
POST `/api/auth/login` Log in an existing user

Authentication endpoints do not require a JWT token.

**Signup request** --- `POST /api/auth/signup`

```json
{
  "name": "John",
  "email": "john@example.com",
  "password": "password123"
}
```

**Login request** --- `POST /api/auth/login`

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

A successful login returns an authentication token.

### Reading APIs

Method Endpoint Description

---

POST `/api/readings` Add a glucose reading
GET `/api/readings` Retrieve the logged-in user's readings
PUT `/api/readings/:id` Update a glucose reading
DELETE `/api/readings/:id` Delete a glucose reading

All reading endpoints require JWT authentication.

**Add reading request** --- `POST /api/readings`

```json
{
  "reading_date": "2026-11-29",
  "time_slot": "Morning (fasting)",
  "glucose_value": 110
}
```

Supported time slots: - `Morning (fasting)` - `After breakfast` -
`After lunch` - `After dinner`

### Reports APIs

---

Method Endpoint Description

---

GET `/api/reports/daily?date=YYYY-MM-DD` Daily report

GET `/api/reports/month-to-date?date=YYYY-MM-DD` First day of selected
month through selected
date

GET `/api/reports/monthly?date=YYYY-MM-DD` Entire previous
calendar month

---

All report endpoints require JWT authentication.

Example:

```text
GET /api/reports/daily?date=2026-11-29
```

## 7. Authentication and Authorization

The application uses JSON Web Tokens (JWT) to authenticate users.

1.  Users register with their name, email, and password.
2.  Passwords are hashed using bcrypt before being stored.
3.  Users log in with their registered credentials.
4.  The server generates a JWT token after successful authentication.
5.  Protected routes verify the token before allowing access.

Send the token in the request header:

```text
Authorization: Bearer <your_jwt_token>
```

Each user's readings and reports are restricted to their own account.
Authentication tokens expire after one day.

## 8. Validation Rules

- Glucose value is required and must be an integer.
- Accepted glucose range is 40--600 mg/dL.
- Reading date cannot be in the future.
- Only one reading is allowed per time slot per day.
- A maximum of four readings is allowed per day.
- Time slots must match one of the four supported values.
- Only the owner of a reading can update or delete it.

## 9. Report Calculations

### Daily Report

- Displays readings for the selected date.
- Shows highest, lowest, and average glucose values.
- Displays the total reading count.
- Lists individual readings and their time slots.

### Month-to-Date Report

- Starts on the first day of the selected month.
- Ends on the selected date.
- Calculates highest, lowest, average, and total readings.

### Monthly Report

- Covers the entire previous calendar month.
- Calculates highest, lowest, average, and total readings.

### Empty Reports

When no readings are available for a selected period: - Highest, lowest,
and average values are returned as `null`. - Total readings are returned
as zero. - A friendly empty-state message is displayed.

Average glucose values are rounded to one decimal place.

## 10. Error Handling

The API uses appropriate HTTP status codes.

Status Code Description

---

200 Request successful
201 Resource created successfully
400 Invalid request or validation error
401 Unauthorized or invalid authentication token
404 Requested resource not found
500 Internal server error

## 11. Testing

The application has been manually tested using Postman and the browser.
Automated tests have not been added.

Manual testing included: - User signup and login. - JWT authentication
and protected routes. - Adding, retrieving, updating, and deleting
glucose readings. - Empty-field and glucose range validation. -
Future-date restriction. - Duplicate time-slot prevention. - User data
isolation using separate accounts. - Daily, month-to-date, and
previous-month report calculations. - Empty report responses.

## 12. Notes: Assumptions and Design Decisions

- Glucose values are measured in mg/dL.
- Each user can access only their own readings.
- Each day supports four predefined time slots.
- Each time slot can contain only one reading per day for a user.
- Monthly reports refer to the complete previous calendar month.
- Month-to-date reports include the selected date.
- Empty reports return `null` summary values and zero total readings.
- Passwords are stored as bcrypt hashes.
- Authentication tokens expire after one day.

## 13. Future Improvements

- Automated backend and frontend tests.
- Production deployment.
- Improved accessibility.
- Additional data export options.
- Enhanced reporting and analytics.

---

## 14. Application Screenshots

### Dashboard
![Blood Glucose Tracker Dashboard](screenshots/dashboard.png)... more images are added

**Sweety -- Blood Glucose Tracker**

A simple and secure application for managing daily blood glucose
readings and understanding glucose measurement history.
