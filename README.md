# Car Dealer Website - Setup Instructions

## Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- XAMPP or standalone MySQL installation

## Setup Steps

### 1. Database Setup
1. Open MySQL (via XAMPP or command line)
2. Create the database and tables by running the SQL script:
   ```bash
   mysql -u root -p < server/database/schema.sql
   ```
   Or copy-paste the contents of `server/database/schema.sql` into phpMyAdmin or MySQL Workbench.

### 2. Install Dependencies
```bash
cd car-dealer-website
npm install
```

### 3. Configure Environment
```bash
cp .env.example .env
```
Edit `.env` with your MySQL credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=car_dealer
```

### 4. Start the Server
```bash
npm start
```
The server will run at `http://localhost:3000`

### 5. Default Admin Login
- Username: `admin`
- Password: `admin123`

**Important:** Change the default password immediately after first login.

## Features
- **Public Pages:**
  - Homepage with featured cars
  - Inventory with filtering
  - Car details with message form
  - Contact information

- **Admin Panel:**
  - Secure login
  - Dashboard with statistics
  - Full inventory management (CRUD)
  - Message management
  - Contact information editing

## Currency
All prices are in Hong Kong Dollar (HKD)

## Notes
- Images are URL-based (admin enters image URLs)
- All prices stored and displayed in HKD
- Passwords are securely hashed with bcrypt
