# Artisan Marketplace

Full-stack artisan ecommerce platform:
- `backend` (Node.js + Express + MongoDB + Cloudinary + Nodemailer SMTP)
- `ecommerce-frontend` (React + Vite + Tailwind)
- `dashboard` (React + Vite admin/seller dashboard)

## 1. Prerequisites

- Node.js `18+` (recommended `20+`)
- npm
- MongoDB (local or Atlas URI)
- Cloudinary account
- Gmail account with App Password (for email)

## 2. Quick start

From project root, install all dependencies:

```bash
cd backend && npm install
cd ../ecommerce-frontend && npm install
cd ../dashboard && npm install
```

Create env files:
- `backend/.env`
- `ecommerce-frontend/.env`
- `dashboard/.env`

Use the templates below, then run the apps in 3 terminals.

## 3. Environment variables

### 3.1 `backend/.env`

```env
PORT=5000
NODE_ENV=development

# Database
DATABASE_LOCAL=mongodb://127.0.0.1:27017/artisan-marketplace

# Auth
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

# URLs / CORS
FRONTEND_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173
APP_NAME=Artisan Marketplace

# Email (Gmail SMTP)
# For EMAIL_PASSWORD, use a Google App Password (not your Gmail login password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USERNAME=your_gmail@gmail.com
EMAIL_PASSWORD=your_16_char_google_app_password
EMAIL_FROM=your_gmail@gmail.com
EMAIL_FROM_NAME=Artisan Marketplace

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Translation (optional)
GOOGLE_TRANSLATE_API_KEY=your_google_translate_api_key
TRANSLATION_CACHE_PROVIDER=memory
TRANSLATION_CACHE_TTL_MS=86400000
TRANSLATION_MAX_BATCH_SIZE=50

# Redis cache (optional, if TRANSLATION_CACHE_PROVIDER=redis)
REDIS_URL=redis://localhost:6379
```

### 3.2 `ecommerce-frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
VITE_SELLER_DASHBOARD_URL=http://localhost:5174
```

### 3.3 `dashboard/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

## 4. Gmail setup (required for email)

1. Enable 2-Step Verification on your Google account.
2. Create an App Password in Google Account security settings.
3. Put that App Password in `EMAIL_PASSWORD`.
4. Restart backend after changing env values.

## 5. Seed database (optional)

From `backend`:

```bash
npm run seed
```

Without reset:

```bash
npm run seed:no-reset
```

## 6. Run apps (development)

Open 3 terminals from project root.

Terminal 1:

```bash
cd backend
npm run dev
```

Backend: `http://localhost:5000`

Terminal 2:

```bash
cd ecommerce-frontend
npm run dev
```

Frontend: `http://localhost:5173`

Terminal 3:

```bash
cd dashboard
npm run dev
```

Dashboard: `http://localhost:5174`

## 7. Build for production

```bash
# backend
cd backend
npm run build
npm start

# frontend
cd ../ecommerce-frontend
npm run build
npm run preview

# dashboard
cd ../dashboard
npm run build
npm run preview
```

## 8. Common issues

- `ECONNREFUSED` in frontend:
  - Backend is not running on `5000`.
- Auth API/network errors:
  - Check `VITE_API_URL`, `FRONTEND_URL`, and `CORS_ORIGIN`.
- Email not sending with Gmail:
  - Confirm `EMAIL_HOST=smtp.gmail.com`, `EMAIL_PORT=587`, and App Password is used.
- Email link opens wrong app URL:
  - Fix `FRONTEND_URL` in backend `.env`.
- Cloudinary uploads fail:
  - Verify cloud name, key, and secret.

## 9. Scripts reference

Backend:
- `npm run dev` - start dev server
- `npm run build` - compile TypeScript
- `npm start` - run compiled server
- `npm run seed` - reset and seed DB
- `npm run seed:no-reset` - seed without reset

Frontend and dashboard:
- `npm run dev` - start Vite dev server
- `npm run build` - production build
- `npm run preview` - preview production build
- `npm run lint` - run ESLint
