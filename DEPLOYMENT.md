# Omnifood India — Deployment Guide

This is a full-stack application:
- **Frontend** → React + Vite → deploy on **Vercel** (free)
- **Backend** → Node.js + Express → deploy on **Render** (free)
- **Database** → MongoDB → use **MongoDB Atlas** (free tier)

---

## Step 1 — Set Up MongoDB Atlas (Database)

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com) and sign up / log in.
2. Create a **free M0 cluster** (choose Singapore region for best latency from India).
3. Under **Database Access**, create a user with a strong password (note it down).
4. Under **Network Access**, click **Add IP Address → Allow Access from Anywhere** (`0.0.0.0/0`).
5. Click **Connect → Drivers** and copy your connection string. It looks like:
   ```
   mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/omnifood_india?retryWrites=true&w=majority
   ```
6. Keep this URL handy — you'll need it for the backend.

---

## Step 2 — Deploy the Backend on Render

1. Push the **`backend/`** folder to a GitHub repo (or the whole project).
2. Go to [https://render.com](https://render.com) and sign up / log in.
3. Click **New → Web Service** → connect your GitHub repo.
4. If the repo contains both frontend and backend, set the **Root Directory** to `backend`.
5. Render will auto-detect the `render.yaml` — confirm these settings:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node
6. Under **Environment Variables**, add all of the following:

   | Key | Value |
   |-----|-------|
   | `NODE_ENV` | `production` |
   | `PORT` | `10000` |
   | `MONGODB_URI` | your Atlas connection string from Step 1 |
   | `JWT_SECRET` | any random 32+ character string (e.g. use [https://generate-secret.now.sh/32](https://generate-secret.now.sh/32)) |
   | `JWT_EXPIRES_IN` | `7d` |
   | `RAZORPAY_KEY_ID` | from your Razorpay dashboard |
   | `RAZORPAY_KEY_SECRET` | from your Razorpay dashboard |
   | `RAZORPAY_WEBHOOK_SECRET` | from your Razorpay webhook settings |
   | `STRIPE_SECRET_KEY` | from Stripe (optional — only if using Stripe) |
   | `STRIPE_WEBHOOK_SECRET` | from Stripe (optional) |
   | `SMTP_HOST` | `smtp.gmail.com` |
   | `SMTP_PORT` | `587` |
   | `SMTP_USER` | your Gmail address |
   | `SMTP_PASS` | your Gmail **App Password** (not your regular password — generate at myaccount.google.com/apppasswords) |
   | `EMAIL_FROM` | `Omnifood India <your@email.com>` |
   | `FRONTEND_URL` | your Vercel URL (add this after Step 3 is done, e.g. `https://omnifood-india.vercel.app`) |

7. Click **Create Web Service**. Render will deploy and give you a URL like:
   ```
   https://omnifood-india-api.onrender.com
   ```
   Keep this URL — you'll need it for the frontend.

> **Note on Render free tier**: The free plan spins down after 15 minutes of inactivity. First request after sleep takes ~30 seconds. Upgrade to the $7/month Starter plan for always-on.

---

## Step 3 — Deploy the Frontend on Vercel

1. Go to [https://vercel.com](https://vercel.com) and sign up / log in with GitHub.
2. Click **Add New → Project** → import your GitHub repo.
3. If the repo contains both frontend and backend, set **Root Directory** to `frontend`.
4. Vercel auto-detects Vite. Confirm:
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Under **Environment Variables**, add:

   | Key | Value |
   |-----|-------|
   | `VITE_API_URL` | `https://omnifood-india-api.onrender.com/api` (your Render URL + `/api`) |
   | `VITE_RAZORPAY_KEY_ID` | your Razorpay Key ID (the public one, starts with `rzp_`) |

6. Click **Deploy**. After ~1 minute, you'll get a URL like:
   ```
   https://omnifood-india.vercel.app
   ```

7. Go back to Render and update the `FRONTEND_URL` env var to this Vercel URL. Then redeploy the backend (or it picks it up on next deploy).

---

## Step 4 — Seed the Database (Optional)

After deployment, you can seed initial meals/categories:

```bash
# Clone the repo locally
cd backend
npm install
cp .env.example .env
# Fill in your .env with the real values from Steps 1-2
node src/utils/seed.js
```

---

## Local Development

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in .env values
npm run dev        # starts on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api in .env
npm run dev        # starts on http://localhost:5173
```

---

## Project Structure

```
omnifood-india/
├── frontend/                  # React + Vite app
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/        # Navbar, Footer
│   │   │   └── shared/        # CartDrawer, MealCard, ErrorBoundary, LoadingSpinner
│   │   ├── layouts/           # MainLayout, AdminLayout
│   │   ├── pages/             # All page components
│   │   │   └── admin/         # Admin panel pages
│   │   ├── services/          # api.js (axios instance)
│   │   └── store/             # Zustand stores (auth, cart, theme)
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── vercel.json            # Vercel SPA routing fix
│   └── package.json
│
├── backend/                   # Node.js + Express API
│   ├── src/
│   │   ├── config/            # db.js
│   │   ├── controllers/       # auth, meal, cart, order, payment, admin, subscription, contact
│   │   ├── middleware/        # auth.js, errorHandler.js
│   │   ├── models/            # All Mongoose models (index.js)
│   │   ├── routes/            # All Express routers
│   │   ├── utils/             # logger, email, apiResponse, seed
│   │   ├── tests/             # Jest tests
│   │   ├── app.js             # Express app setup
│   │   └── server.js          # Entry point
│   ├── render.yaml            # Render deployment config
│   └── package.json
│
└── DEPLOYMENT.md              # This file
```

---

## Common Issues & Fixes

**Frontend shows blank page after deploy**
- Check that `vercel.json` has the rewrite rule (it does ✅). If routes 404, redeploy from Vercel dashboard.

**API calls fail (CORS error)**
- Make sure `FRONTEND_URL` in Render env vars matches your exact Vercel URL (no trailing slash).

**MongoDB connection fails**
- Double-check the Atlas connection string. Make sure Network Access allows `0.0.0.0/0`.

**Razorpay not working**
- In test mode, use Razorpay test credentials. For production, complete KYC on Razorpay dashboard.
- Never expose `RAZORPAY_KEY_SECRET` in the frontend — it's backend-only.

**Render service sleeps (free tier)**
- First request after idle takes ~30s. Use [UptimeRobot](https://uptimerobot.com) (free) to ping your Render URL every 5 minutes to keep it awake.
