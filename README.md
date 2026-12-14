# BookNest

**BookNest** is a full-stack MERN Library Management System & Online Bookstore featuring an editorial storefront, e-commerce checkout (Razorpay & Cash on Delivery), separate physical library inventory & circulation management, and dedicated Admin and Librarian dashboards.

---

## Tech Stack

- **Frontend:** React 18, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, Context API, Lucide React, Recharts, React Hot Toast
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Multer, Nodemailer, PDFKit, Helmet, Express Rate Limit, Express Validator
- **Integrations:** MongoDB / MongoDB Atlas, Cloudinary (image uploads with local fallback), Razorpay (online payments), Nodemailer (transactional emails)

---

## Project Structure

```text
BookNest/
  client/          # Vite + React frontend
  server/          # Express + MongoDB REST API
  README.md
  .gitignore
```

---

## Setup & Installation

### 1. Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local service or MongoDB Atlas URI)

### 2. Environment Variables

Copy the example files and configure your environment values:

- `server/.env.example` -> `server/.env`
- `client/.env.example` -> `client/.env`

See `server/.env.example` for `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `CLOUDINARY_*`, `RAZORPAY_*`, `EMAIL_*`, and initial admin credentials.

> **Note on External Integrations:**
> - **Cloudinary:** If `CLOUDINARY_*` credentials are omitted, book cover uploads gracefully fall back to local `/uploads` storage served by Express.
> - **Razorpay:** Online payment checkout (`razorpay`) requires valid `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. Cash on Delivery (`cod`) works out of the box.
> - **Nodemailer:** Password reset and confirmation emails require `EMAIL_USER` and `EMAIL_PASSWORD`. Without them, email dispatch is logged clearly without faking delivery.

### 3. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 4. Seed Initial Data

```bash
cd server
npm run seed
```

### 5. Run Locally

**Backend:**
```bash
cd server
npm run dev
```

**Frontend:**
```bash
cd client
npm run dev
```
