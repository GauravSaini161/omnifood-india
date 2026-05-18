# 🇮🇳 Omnifood India

**Healthy Meals Delivered Across India**

A full-stack food delivery subscription platform — React + Vite frontend, Node.js + Express backend, MongoDB, JWT auth, Razorpay payments.

---

## 👥 Team

| Name | Role |
|------|------|
| Gaurav Saini | Founder & Frontend Developer |
| Himanshu Saini | Database & Documentation |
| Firoz Khan | Backend & API Development |

📍 **HQ:** Jaipur, Rajasthan, India  
📧 **Email:** support@omnifoodindia.in  
📞 **Phone:** +91 98765 43210  
⏰ **Hours:** Monday–Saturday, 9:00 AM – 8:00 PM IST

---

## 🚀 Quick Start

```bash
# Backend
cd backend
cp .env.example .env   # fill in your values
npm install
npm run dev            # http://localhost:5000

# Frontend
cd frontend
cp .env.example .env   # fill in your values
npm install
npm run dev            # http://localhost:5173
```

### Seed Indian Data

```bash
cd backend
node src/utils/seed.js
```

**Demo credentials:**
- Admin: `admin@omnifoodindia.in` / `Admin@123`
- User: `amit.sharma@gmail.com` / `User@123`

---

## 💳 Payment Gateway — Razorpay (Primary)

1. Create account at [razorpay.com](https://razorpay.com)
2. Get your Key ID and Key Secret from Dashboard → Settings → API Keys
3. Add to `backend/.env`:

```env
RAZORPAY_KEY_ID=rzp_live_...
RAZORPAY_KEY_SECRET=your_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```

4. Add to `frontend/.env`:

```env
VITE_RAZORPAY_KEY_ID=rzp_live_...
```

**Supported methods:** UPI · Google Pay · PhonePe · Paytm · Debit/Credit Card · Net Banking

### Stripe (Optional Fallback)

```env
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

---

## 🍛 Indian Meals

| Meal | Price | Type |
|------|-------|------|
| Paneer Tikka Bowl | ₹299 | Non-Veg |
| Rajma Brown Rice | ₹249 | Vegan |
| Millet Khichdi | ₹219 | Vegan, GF |
| Grilled Tandoori Chicken | ₹349 | Non-Veg |
| Palak Corn Quinoa Bowl | ₹279 | Vegan, GF |
| Oats Upma | ₹179 | Vegan |
| Moong Dal Chilla | ₹199 | Vegetarian |
| Chickpea Salad | ₹229 | Vegan, GF |

---

## 💰 Subscription Plans (₹ INR)

| Plan | Monthly | Annual |
|------|---------|--------|
| Starter | ₹2,499 | ₹2,124 |
| Complete | ₹4,499 | ₹3,824 |
| Premium | ₹6,999 | ₹5,949 |

---

## 🏙️ Delivery Cities

Jaipur · Delhi · Mumbai · Bengaluru · Pune · Chandigarh · Gurugram

---

## 🧪 Tests

```bash
cd backend
npm test
```

Covers: Auth · Meals API · Cart · Orders · Subscriptions · Payments

---

## 🚢 Deployment

**Backend → Render (Singapore region)**

```bash
# Set all env vars in Render dashboard
# render.yaml already configured
```

**Frontend → Vercel**

```bash
vercel --prod
# Set VITE_API_URL and VITE_RAZORPAY_KEY_ID in Vercel env
```

---

## ⚙️ Environment Variables

### Backend (`.env`)

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=min_32_chars
JWT_EXPIRES_IN=7d
RAZORPAY_KEY_ID=rzp_live_...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...
STRIPE_SECRET_KEY=sk_live_...  # optional
STRIPE_WEBHOOK_SECRET=...       # optional
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=support@omnifoodindia.in
SMTP_PASS=your_app_password
EMAIL_FROM=Omnifood India <support@omnifoodindia.in>
FRONTEND_URL=https://omnifoodindia.in
```

### Frontend (`.env`)

```env
VITE_API_URL=https://api.omnifoodindia.in/api
VITE_RAZORPAY_KEY_ID=rzp_live_...
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...  # optional
```

---

*Proudly built in India 🇮🇳 — Omnifood India, Jaipur, Rajasthan*
