# Omnifood Frontend

React 18 + Vite + Tailwind CSS + Zustand frontend.

## Setup

```bash
cd frontend
cp .env.example .env   # Add your API URL and Stripe key
npm install
npm run dev            # Start on http://localhost:5173
```

## Environment Variables

```env
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## Pages

| Route | Page | Auth |
|-------|------|------|
| / | Home | Public |
| /meals | Meals listing + filters | Public |
| /meals/:id | Meal detail | Public |
| /pricing | Pricing plans | Public |
| /contact | Contact form | Public |
| /login | Login | Public |
| /signup | Register | Public |
| /cart | Cart | Public |
| /checkout | Checkout + Stripe | Auth |
| /order-confirmation/:id | Success | Auth |
| /dashboard | User dashboard | Auth |
| /admin | Admin dashboard | Admin |
| /admin/meals | Manage meals (CRUD) | Admin |
| /admin/orders | Manage orders | Admin |
| /admin/users | Manage users | Admin |

## Tech Stack
- React 18 + Vite
- Tailwind CSS (dark theme)
- Zustand (auth + cart state)
- React Router DOM v6
- React Hook Form + Zod
- Framer Motion
- Recharts (admin charts)
- Axios
- react-hot-toast

## Deploy to Vercel
```bash
# Connect GitHub repo to Vercel
# Framework: Vite
# Build command: npm run build
# Output dir: dist
# Add env vars in Vercel dashboard
```
