# Project Setup Guide

This project requires environment variables to run correctly.
Before starting the server, you **must create a `.env` file** in the root of the project.

---

## 📦 Prerequisites

Make sure you have the following installed:

- **Node.js** (v22+ recommended)
- **npm** or **yarn**
- **MongoDB** (local or Atlas)

---

## ⚙️ Environment Variables

Create a file named **`.env`** in the root directory and add the following variables:

```env
PORT=3000
NODE_ENV=development

MONGO_URI="mongodb+srv://<username>:<password>@cluster0.ht3xicn.mongodb.net/?appName=Cluster0"
DATABASE_LOCAL="mongodb://127.0.0.1:27017/artisan"

# JWT
JWT_SECRET="replace-with-a-strong-secret"
JWT_EXPIRES_IN="7d"

# SMTP (real provider, not Mailtrap)
# Example for Gmail SMTP:
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=465
EMAIL_SECURE=true
EMAIL_USERNAME="your-business-email@gmail.com"
EMAIL_PASSWORD="your-app-password"
EMAIL_FROM="your-business-email@gmail.com"
EMAIL_FROM_NAME="Artisan Marketplace"

# Optional if using a provider service preset (e.g. gmail, outlook)
# EMAIL_SERVICE=gmail

# Frontend URLs used in verification/reset emails
STORE_FRONTEND_URL="http://localhost:5173"
DASHBOARD_FRONTEND_URL="http://localhost:5174"

# Backward-compatible fallback (optional)
FRONTEND_URL="http://localhost:5173"

# CORS list (comma separated)
CORS_ORIGIN="http://localhost:5173,http://localhost:5174"

APP_NAME="Artisan Marketplace"
```

### 🔐 Important Notes

- **Do NOT commit your `.env` file** to version control.
- Replace `<username>` and `<password>` with your own MongoDB credentials.
- Choose **one database option**:
  - `MONGO_URI` → for MongoDB Atlas (cloud)
  - `DATABASE_LOCAL` → for local MongoDB

---

## 🚀 Running the Project

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The server will run on:

```
http://localhost:3000
```

---

## 🧠 Tech Stack

- Node.js
- Express
- MongoDB & Mongoose
- Zod (input validation)

---

## 📧 Recommended setup for real email delivery

Use a transactional mailbox/provider (Brevo, SendGrid, Postmark, AWS SES) and plug its SMTP credentials into the `EMAIL_*` variables above.

Fast local option:
1. Create a dedicated sender mailbox (not a personal inbox).
2. Generate SMTP credentials (or app password for Gmail).
3. Set `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE`, `EMAIL_USERNAME`, `EMAIL_PASSWORD`, and `EMAIL_FROM`.
4. Restart the backend server.

The backend now supports separate email links for:
- `STORE_FRONTEND_URL` for shoppers/ecommerce.
- `DASHBOARD_FRONTEND_URL` for artisans/admin dashboard.
