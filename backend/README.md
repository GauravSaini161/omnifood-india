# Omnifood Backend API

Node.js + Express + MongoDB REST API.

## Setup

```bash
cd backend
cp .env.example .env   # Fill in your values
npm install
npm run seed           # Seed DB with demo data
npm run dev            # Start dev server on :5000
```

## API Endpoints

### Auth
| Method | Route | Access |
|--------|-------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Protected |

### Meals
| Method | Route | Access |
|--------|-------|--------|
| GET | /api/meals | Public |
| GET | /api/meals/:id | Public |
| POST | /api/meals | Admin |
| PUT | /api/meals/:id | Admin |
| DELETE | /api/meals/:id | Admin |
| GET | /api/meals/categories | Public |

### Cart
| Method | Route | Access |
|--------|-------|--------|
| GET | /api/cart | Auth |
| POST | /api/cart/add | Auth |
| PUT | /api/cart/update | Auth |
| DELETE | /api/cart/remove/:id | Auth |

### Orders
| Method | Route | Access |
|--------|-------|--------|
| POST | /api/orders | Auth |
| GET | /api/orders | Auth |
| GET | /api/orders/:id | Auth |
| PUT | /api/orders/:id/status | Admin |

### Payments
| Method | Route | Access |
|--------|-------|--------|
| POST | /api/payments/create-intent | Auth |
| POST | /api/payments/webhook | Public |

### Admin
| Method | Route | Access |
|--------|-------|--------|
| GET | /api/admin/dashboard | Admin |
| GET | /api/admin/users | Admin |
| PUT | /api/admin/users/:id | Admin |
| DELETE | /api/admin/users/:id | Admin |

### Contact
| Method | Route | Access |
|--------|-------|--------|
| POST | /api/contact | Public |

## Default Credentials
- **Admin**: admin@omnifood.com / Admin@123
- **User**: alice@example.com / User@123

## Deploy to Render
```bash
# Push to GitHub then connect repo to Render
# Set environment variables in Render dashboard
# Build: npm install | Start: npm start
```
