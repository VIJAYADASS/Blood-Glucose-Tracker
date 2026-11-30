# Sweety – Blood Glucose Tracker

A full-stack blood glucose tracking application that allows users to securely record, manage, and monitor their daily glucose measurements. It also provides daily, month-to-date, and monthly reports with visual glucose trends.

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
- View all personal glucose readings.
- Edit existing readings.
- Delete readings.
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
- Total reading count.
- Daily reading details.
- Glucose trend visualizations.
- Friendly empty states when no readings are available.

## 2. Technologies Used

### Frontend

- React.js – User interface.
- Vite – Frontend development and build tool.
- Tailwind CSS – Styling.
- React Router DOM – Application routing.
- JavaScript – Application logic.
- Fetch API – Backend communication.

### Backend

- Node.js – JavaScript runtime.
- Express.js – Backend framework.
- PostgreSQL – Relational database.
- pg – PostgreSQL database connection.
- bcrypt – Password hashing.
- JSON Web Token (JWT) – Authentication.
- dotenv – Environment variable management.
- CORS – Cross-origin resource sharing.

### Development and Testing

- Visual Studio Code.
- Postman.
- Git and GitHub.

## 3. Project Structure

```text
Blood Glucose/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── readingController.js
│   │   │   └── reportController.js
│   │   │
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   │
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── readingRoutes.js
│   │   │   └── reportRoutes.js
│   │   │
│   │   └── server.js
│   │
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── AddReading.jsx
│   │   │   ├── Readings.jsx
│   │   │   └── Reports.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## 4. Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL
- Postman (for API testing)

## 5. Installation and Setup

### Step 1: Clone the repository

```bash
git clone <your-repository-url>
cd "Blood Glucose"
```

### Step 2: Set up the backend

```bash
cd backend
npm install
```

### Step 3: Configure environment variables

Create a `.env` file inside the `backend` folder.

```env
PORT=5001

DB_USER=your_database_user
DB_HOST=localhost
DB_NAME=your_database_name
DB_PASSWORD=your_database_password
DB_PORT=5432

JWT_SECRET=your_secure_random_secret
```

Replace the example values with your PostgreSQL credentials and a secure JWT secret.

**Important:** Never commit your `.env` file or expose database credentials and JWT secrets.

### Step 4: Configure PostgreSQL

Create a PostgreSQL database and configure the required tables.

The application uses:

**Users table**

- id
- name
- email
- password

**Readings table**

- id
- user_id
- reading_date
- time_slot
- glucose_value

The readings table uses a foreign key to associate readings with users and a unique constraint to prevent duplicate time slots for the same user and date.

It also validates the allowed glucose range and supported time slots.

Make sure the database schema is created before starting the application.

### Step 5: Start the backend server

From the `backend` folder:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5001
```

### Step 6: Set up the frontend

Open a second terminal and navigate to the project folder.

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at the Vite development URL, usually:

```text
http://localhost:5173
```

Open that address in your browser.

## 6. API Documentation

Base URL:

```text
http://localhost:5001
```

### Authentication APIs

| Method | Endpoint           | Description             |
| ------ | ------------------ | ----------------------- |
| POST   | `/api/auth/signup` | Register a new user     |
| POST   | `/api/auth/login`  | Log in an existing user |

Authentication endpoints do not require a JWT token.

### Signup Request

`POST /api/auth/signup`

```json
{
  "name": "John",
  "email": "john@example.com",
  "password": "password123"
}
```

### Login Request

`POST /api/auth/login`

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

A successful login returns an authentication token.

### Reading APIs

| Method | Endpoint            | Description                            |
| ------ | ------------------- | -------------------------------------- |
| POST   | `/api/readings`     | Add a glucose reading                  |
| GET    | `/api/readings`     | Retrieve the logged-in user's readings |
| PUT    | `/api/readings/:id` | Update a glucose reading               |
| DELETE | `/api/readings/:id` | Delete a glucose reading               |

All reading endpoints require JWT authentication.

### Add Reading Request

`POST /api/readings`

```json
{
  "reading_date": "2026-11-29",
  "time_slot": "Morning (fasting)",
  "glucose_value": 110
}
```

### Supported Time Slots

- Morning (fasting)
- After breakfast
- After lunch
- After dinner

### Reports APIs

| Method | Endpoint                                     | Description                                       |
| ------ | -------------------------------------------- | ------------------------------------------------- |
| GET    | `/api/reports/daily?date=YYYY-MM-DD`         | Daily report                                      |
| GET    | `/api/reports/month-to-date?date=YYYY-MM-DD` | First day of selected month through selected date |
| GET    | `/api/reports/monthly?date=YYYY-MM-DD`       | Entire previous calendar month                    |

All report endpoints require JWT authentication.

### Example Report Request

```text
GET /api/reports/daily?date=2026-11-29
```

## 7. Authentication and Authorization

The application uses JSON Web Tokens (JWT) to authenticate users.

1. Users register with their name, email, and password.
2. Passwords are hashed using bcrypt before being stored.
3. Users log in with their registered credentials.
4. The server generates a JWT token after successful authentication.
5. Protected routes verify the token before allowing access.

Authorization header format:

```text
Authorization: Bearer <your_jwt_token>
```

Each user's readings and reports are restricted to their own account.

## 8. Validation Rules

The application applies the following validation rules:

- Glucose value is required.
- Glucose value must be an integer.
- Accepted glucose range is 40–600 mg/dL.
- Reading date cannot be in the future.
- Only one reading is allowed per time slot per day.
- A maximum of four readings is allowed per day.
- Only the owner of a reading can update or delete it.
- Time slots must match one of the four supported values.

## 9. Report Calculations

### Daily Report

- Displays readings for the selected date.
- Shows highest glucose value.
- Shows lowest glucose value.
- Calculates average glucose value.
- Displays total readings.
- Lists individual readings and their time slots.

### Month-to-Date Report

- Starts on the first day of the selected month.
- Ends on the selected date.
- Calculates highest, lowest, average, and total readings.

### Monthly Report

- Covers the entire previous calendar month.
- Calculates highest, lowest, average, and total readings.

### Empty Reports

When no readings are available for a selected period:

- Highest, lowest, and average values are returned as null.
- Total readings are returned as zero.
- A friendly empty-state message is displayed.

Average glucose values are rounded to one decimal place.

## 10. Error Handling

The API uses appropriate HTTP status codes.

| Status Code | Description                                  |
| ----------- | -------------------------------------------- |
| 200         | Request successful                           |
| 201         | Resource created successfully                |
| 400         | Invalid request or validation error          |
| 401         | Unauthorized or invalid authentication token |
| 404         | Requested resource not found                 |
| 500         | Internal server error                        |

## 11. Testing

The application has been manually tested using Postman and the browser.

Testing includes:

- User signup and login.
- JWT authentication.
- Protected routes.
- Adding glucose readings.
- Retrieving user-specific readings.
- Updating and deleting readings.
- Empty-field validation.
- Glucose value range validation.
- Future-date restriction.
- Duplicate time-slot prevention.
- Maximum four readings per day.
- User data isolation using separate accounts.
- Daily report calculations.
- Month-to-date report calculations.
- Previous monthly report calculations.
- Empty report responses.

## 12. Assumptions and Design Decisions

- Glucose values are measured in mg/dL.
- Each user can access only their own readings.
- Each day supports four predefined time slots.
- Each time slot can contain only one reading per day for a user.
- The maximum number of readings per day is four.
- Future reading dates are not allowed.
- Monthly reports refer to the complete previous calendar month.
- Month-to-date reports include the selected date.
- Empty reports return null summary values and zero total readings.
- Passwords are stored as bcrypt hashes.
- Authentication tokens expire after one day.

## 13. Future Improvements

- Automated backend and frontend tests.
- Production deployment.
- Improved accessibility.
- Additional data export options.
- Enhanced reporting and analytics.

---

**Sweety – Blood Glucose Tracker**

A simple and secure application for managing daily blood glucose readings and understanding glucose measurement history.
