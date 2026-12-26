# Shop & Dine — Dynamic E-Commerce Website for Products & Restaurants

A full-stack, responsive e-commerce and restaurant ordering platform built with **React**, **Django REST Framework**, and **MySQL**.

## Key Features
- **Authentication**: User Registration & Login powered by JWT (SimpleJWT).
- **Products & Restaurants**: Dynamic catalog pulled directly from MySQL with live search and category/cuisine filtering.
- **Shopping Cart & Cash on Delivery Orders**: Add products and restaurant menu items to a unified cart, adjust quantities, enter a delivery address, and place orders (no online payment required).
- **Order History**: Customers can view their past orders and live order status (`Pending`, `Confirmed`, `Delivered`).
- **Admin Panel**: Dedicated React Admin Panel (plus Django's built-in `/admin/`) for staff users to add, edit, and delete **Products**, **Restaurants**, **Menu Items**, and update **Order** statuses.
- **Professional UI/UX**: Clean, responsive design with toast notifications, empty states, status badges, and zero external CSS build issues.

---

## Project Structure
```text
shop-and-dine/
├── database/
│   └── schema.sql            # MySQL database creation script
├── backend/
│   ├── core/                 # Django project settings & URLs
│   ├── shop/                 # Models, serializers, views, admin, seed command
│   ├── .env.example
│   ├── manage.py
│   └── requirements.txt
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api.js
        ├── App.jsx
        ├── main.jsx
        ├── styles.css
        └── components/
            ├── Auth.jsx
            ├── Catalog.jsx
            ├── Cart.jsx
            ├── Orders.jsx
            ├── AdminPanel.jsx
            └── Toast.jsx
```

---

## Setup Instructions

### 1. MySQL Database Setup
Log into MySQL and run:
```sql
SOURCE database/schema.sql;
```
Or manually:
```sql
CREATE DATABASE IF NOT EXISTS ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend Setup (Django)
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

Update database credentials in `backend/core/settings.py` (or set environment variables matching `backend/.env.example`):
- `DB_NAME=ecommerce_db`
- `DB_USER=root`
- `DB_PASSWORD=your_mysql_password`
- `DB_HOST=localhost`
- `DB_PORT=3306`

Run migrations, seed sample data, create an admin user, and start the server:
```bash
python manage.py makemigrations
python manage.py migrate
python manage.py seed_data
python manage.py createsuperuser
python manage.py runserver
```
The backend API runs at `http://127.0.0.1:8000/api/` and Django Admin at `http://127.0.0.1:8000/admin/`.

### 3. Frontend Setup (React + Vite)
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Admin Access
1. Log in with the superuser account you created via `python manage.py createsuperuser`.
2. Click **Admin Panel** in the top navigation bar to manage products, restaurants, menu items, and order statuses.
