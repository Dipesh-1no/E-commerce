# LUXE — Premium Fashion eCommerce Platform

A full-stack clothing eCommerce website with luxury UI, admin dashboard, promotion engine, order tracking, return/exchange system, COD, WhatsApp support, and advanced campaign management.

## 🏗 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14 + TypeScript |
| **Styling** | Tailwind CSS + Framer Motion |
| **State** | Zustand (persisted) |
| **Charts** | Recharts |
| **Backend** | Node.js + Express.js |
| **Database** | MongoDB + Mongoose |
| **Auth** | JWT + bcrypt |
| **Uploads** | Cloudinary |
| **Payments** | Razorpay + COD |
| **Messaging** | WhatsApp Cloud API |

## 📁 Project Structure

```
luxe-store/
├── client/                 # Next.js 14 Frontend
│   ├── src/
│   │   ├── app/           # Pages (App Router)
│   │   │   ├── admin/     # Admin Dashboard
│   │   │   ├── auth/      # Login/Register
│   │   │   ├── products/  # Product pages
│   │   │   ├── checkout/  # Checkout flow
│   │   │   └── account/   # User account
│   │   ├── components/    # Reusable UI
│   │   │   ├── layout/    # Navbar, Footer, MobileNav
│   │   │   ├── ui/        # ProductCard, CartDrawer, SizeChart
│   │   │   └── promo/     # HeroBanner, PromoStrip, Popup, Countdown
│   │   ├── lib/           # API client, Zustand stores, utils
│   │   └── types/         # TypeScript interfaces
│   └── ...config files
│
├── server/                 # Express.js Backend
│   ├── src/
│   │   ├── config/        # DB, Cloudinary, Razorpay
│   │   ├── models/        # Mongoose schemas
│   │   ├── middleware/    # Auth, upload, error handling
│   │   ├── routes/        # API routes
│   │   ├── services/      # WhatsApp service
│   │   └── utils/         # Seed data
│   └── .env.example
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (Atlas or local)
- npm or yarn

### 1. Clone & Install

```bash
# Install server dependencies
cd luxe-store/server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

```bash
# Server
cp server/.env.example server/.env
# Edit server/.env with your credentials
```

Key variables:
- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — Any random string
- `CLOUDINARY_*` — Cloudinary credentials (for image uploads)
- `RAZORPAY_*` — Razorpay test keys (for payments)
- `WHATSAPP_*` — WhatsApp Cloud API (optional)

### 3. Seed Database

```bash
cd server
npm run seed
```

This creates:
- Admin: `admin@luxestore.com` / `admin123`
- Demo User: `demo@luxestore.com` / `demo123`
- 8 sample products
- 3 promotional campaigns
- 3 coupon codes

### 4. Run Development Servers

```bash
# Terminal 1 — Backend (port 5000)
cd server
npm run dev

# Terminal 2 — Frontend (port 3000)
cd client
npm run dev
```

### 5. Access

- **Store**: http://localhost:3000
- **Admin**: http://localhost:3000/admin
- **API**: http://localhost:5000/api/health

## 📱 Features

### Store
- Homepage with hero banner, flash sale, categories
- Product listing with filters, sorting, search
- Product detail with image gallery, sizes, reviews
- Cart drawer with coupon support
- 3-step checkout (Address → Payment → Confirmation)
- Razorpay + Cash on Delivery
- Order tracking with timeline
- Return & exchange requests
- WhatsApp chat support
- Mobile bottom navigation

### Admin Dashboard
- Analytics with Recharts
- Product CRUD management
- Order management with status updates
- Campaign/promotion engine (18 campaign types)
- Coupon management
- Return/exchange approval
- WhatsApp message sender & bulk campaigns

### Promotion Engine
- Hero banner carousel
- Sticky announcement strip
- Popup discount modals
- Flash sale countdown timer
- Product sale badges
- Stock urgency ("Only 3 left!")
- Exit intent popups
- Category-specific sales
- Device targeting (mobile/desktop)
- Audience targeting (new/returning)
- Campaign analytics (impressions, clicks, conversions)

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@luxestore.com | admin123 |
| User | demo@luxestore.com | demo123 |

## 🎨 Design

- **Font**: Playfair Display (headings) + Inter (body)
- **Colors**: Cream (#faf8f5), Charcoal (#1a1a1a), Gold (#c9a96e)
- **Style**: Luxury fashion brand aesthetic with glassmorphism
- **Responsive**: Mobile-first with tablet and desktop optimization

## 📦 Deployment

- **Frontend**: Deploy `client/` to Vercel
- **Backend**: Deploy `server/` to Railway
- Update `NEXT_PUBLIC_API_URL` and `CLIENT_URL` accordingly

## 📄 License

MIT
