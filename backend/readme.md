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

# Email provider mode: auto | smtp | brevo | resend
# auto will prefer BREVO_API_KEY, then RESEND_API_KEY, else SMTP.
EMAIL_PROVIDER=auto

# Sender identity (required for all providers)
EMAIL_FROM="no-reply@yourdomain.com"
EMAIL_FROM_NAME="Artisan Marketplace"

# HTTP email API timeout (ms)
EMAIL_REQUEST_TIMEOUT_MS=10000

# Option A: Brevo API (recommended on Render free)
BREVO_API_KEY="xkeysib-..."
# BREVO_API_URL="https://api.brevo.com/v3/smtp/email"

# Option B: Resend API
# RESEND_API_KEY="re_..."
# RESEND_API_URL="https://api.resend.com/emails"

# Option C: SMTP (works locally; on Render free SMTP ports are blocked)
# EMAIL_HOST=smtp.gmail.com
# EMAIL_PORT=465
# EMAIL_SECURE=true
# EMAIL_USERNAME="your-business-email@gmail.com"
# EMAIL_PASSWORD="your-app-password"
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

## 📧 Production Email on Render

For Render free instances, use API-based email (`brevo` or `resend`) instead of SMTP.

Brevo quick setup:
1. Create a Brevo account and verify sender/domain.
2. Generate an API key.
3. Set:
   - `EMAIL_PROVIDER=brevo`
   - `BREVO_API_KEY=...`
   - `EMAIL_FROM=verified@yourdomain.com`
   - `EMAIL_FROM_NAME=Artisan Marketplace`
4. Redeploy backend.

Required production URL vars:
- `STORE_FRONTEND_URL=https://your-store-domain.com`
- `DASHBOARD_FRONTEND_URL=https://your-dashboard-domain.com`
- `CORS_ORIGIN=https://your-store-domain.com,https://your-dashboard-domain.com`

The backend uses:
- `STORE_FRONTEND_URL` for shopper email links.
- `DASHBOARD_FRONTEND_URL` for artisan/admin email links.
