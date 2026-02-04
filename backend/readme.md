Good idea 👍 a README like this saves everyone time.

Here’s a **clean, professional `README.md`** you can drop straight into your project. I also added a small security note (important 👀).

---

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
