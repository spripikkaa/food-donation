You are a Senior Full-Stack Engineer building a production-ready, deployable web application.

---

# 🍲 FoodShare – Smart Food Donation Platform

This must be a FULLY FUNCTIONAL, REAL-WORLD APPLICATION with production-level quality.

It must be:
✔ GitHub ready
✔ Vercel deployable
✔ Fully working end-to-end
✔ No mock data only system
✔ Real database driven

---

# 🎯 PRODUCT GOAL

Build a real-time food donation ecosystem connecting:

- Donors (restaurants, individuals)
- Receivers (NGOs, users in need)
- Volunteers (delivery agents)
- Admin (platform control)

Goal:
👉 Reduce food waste and deliver surplus food efficiently in real-time.

---

# 🧭 CORE USER EXPERIENCE (IMPORTANT)

## 🏠 Landing Page
- Clean modern SaaS UI
- Clear CTA:
  - “Donate Food”
  - “Find Food Near You”
- Shows live impact stats:
  - Meals saved
  - Active donations
  - Active volunteers

---

## 👤 Authentication System
- Email/password login
- Role-based system:
  - Donor
  - Receiver
  - Volunteer
  - Admin
- Redirect users based on role

---

# 🍱 DONOR EXPERIENCE (REAL FLOW)

Donor can:
- Create food donation post
- Add:
  - food name
  - quantity (plates/boxes)
  - food type (veg/non-veg)
  - pickup location
  - expiry time (important)
  - optional image upload

After posting:
- Food appears instantly in public feed
- Donor can edit / delete post
- Donor can see status:
  - Pending
  - Assigned
  - Completed

---

# 📍 RECEIVER EXPERIENCE

Receiver can:
- View all available food listings
- Filter by:
  - distance
  - food type
  - availability time
- Click “Request Food”
- See request status:
  - Pending
  - Accepted
  - Completed

---

# 🚚 VOLUNTEER EXPERIENCE

Volunteer can:
- See nearby pickup requests
- Accept delivery task
- View route details (basic location)
- Update status:
  - Picked Up
  - Delivered

---

# 🛠 ADMIN PANEL (IMPORTANT)

Admin can:
- View all users
- Approve or block users
- Monitor donations
- Track deliveries
- View analytics dashboard:
  - total donations
  - meals delivered
  - active users
  - success rate

---

# 🔥 REAL-TIME FEATURES (IMPORTANT UPGRADE)

- Live updates for new food posts
- Auto-refresh listings
- Status updates reflect immediately

---

# ⏳ BUSINESS LOGIC

- Food expires after given time
- Expired food is automatically removed
- Only active donations visible
- Prevent duplicate requests

---

# 📊 EXTRA FEATURES (IMPORTANT FOR RESUME IMPACT)

- Impact dashboard (meals saved)
- Search + filters system
- Notification system (basic toast alerts)
- Activity history per user

---

# 🎨 UI / UX REQUIREMENTS

- Modern startup SaaS design
- Green theme (#2ECC71)
- Clean cards for food listings
- Responsive mobile-first design
- Smooth transitions
- Minimal but professional UI

---

# 🧱 TECH STACK (VERCEL OPTIMIZED)

Frontend:
- Next.js (mandatory)
- Tailwind CSS

Backend:
- Next.js API routes OR Node.js Express

Database:
- MongoDB Atlas

Optional:
- Socket.io (real-time updates)

---

# 📁 PROJECT STRUCTURE

foodshare/
├── app/
├── components/
├── pages/api/
├── lib/
├── models/
├── utils/
├── styles/
├── .env.example
└── README.md

---

# 🚀 DEPLOYMENT REQUIREMENTS

- Must run locally:
  npm install
  npm run dev
  npm run build

- Must deploy on Vercel without errors
- GitHub repo must be clean and documented

---

# ❌ DO NOT

- Do NOT leave features half-built
- Do NOT use only static dummy data
- Do NOT skip backend logic
- Do NOT ignore authentication
- Do NOT break deployment compatibility

---

# 🚀 FINAL GOAL

A fully working production-level SaaS application where:

✔ Donors can post food
✔ Receivers can request food
✔ Volunteers deliver food
✔ Admin controls everything
✔ Real-time updates work
✔ App is deployable on Vercel + GitHub