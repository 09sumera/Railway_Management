# Railway Management System

A full-stack web application for booking and managing train tickets.

## Features
- **User Side:** Register, Login, Search Trains, View Train Details, Book Tickets, View Booking History, Cancel Booking, Update Profile.
- **Admin Side:** Dashboard with Revenue Stats, Manage Trains (Add/Update/Delete), View All Bookings, View All Users.
- **Tech Stack:** React (Vite), Node.js, Express, MySQL, Bootstrap 5, JWT Authentication.

## Setup Instructions

### 1. Database Setup
1. Open your MySQL client (e.g., MySQL Workbench, phpMyAdmin, or command line).
2. Create and initialize the database by running the SQL script located in `database/railway_db.sql`.
   ```bash
   mysql -u root -p < database/railway_db.sql
   ```
3. A default admin is created via the script:
   - Email: `admin@railway.com`
   - Password: `admin123`
   *(If you create a new admin or if the hash doesn't match your local setup, simply register a new user and manually change their role to 'admin' in the database).*

### 2. Backend Setup
1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the `.env.example` file and rename it to `.env`. Update the `DB_PASSWORD` to match your MySQL root password.
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=railway_db
   JWT_SECRET=your_super_secret_jwt_key_here
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Open a new terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

### 4. Running the App
1. The frontend should be running at `http://localhost:3000`.
2. The backend should be running at `http://localhost:5000`.
3. Open your browser and navigate to `http://localhost:3000` to start exploring.

## Additional Notes
- The application uses `react-toastify` for notifications and `bootstrap` for responsive layouts.
- Axios interceptors are set up in `client/src/services/api.js` to automatically attach the JWT token.
