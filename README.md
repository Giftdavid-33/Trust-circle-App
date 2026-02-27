# TrustCircle MVP
**Digital Cooperative Savings Platform**

---

## 📁 Project Structure
```
trustcircle/
├── index.html     ← Full frontend (HTML + CSS + JS)
├── server.js      ← Node.js + Express backend
├── package.json   ← Dependencies
└── README.md      ← This file
```

---

## 🚀 Setup & Run

### Step 1 — Install Node.js
Download from: https://nodejs.org (choose LTS version)

### Step 2 — Open folder in VS Code terminal
```bash
cd trustcircle
```

### Step 3 — Install dependencies
```bash
npm install
```

### Step 4 — Start the server
```bash
node server.js
```

### Step 5 — Open in browser
Go to: **http://localhost:3000**

That's it! TrustCircle is live 🎉

---

## 🔑 Test Login Credentials
- **Email:** adaeze@email.com
- **Password:** password123

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/users/me | Get my profile |
| PUT | /api/users/me | Update profile |
| GET | /api/groups | Get my groups |
| POST | /api/groups | Create a group |
| GET | /api/groups/:id | Group details |
| POST | /api/groups/:id/join | Join a group |
| GET | /api/payments | My payments |
| POST | /api/payments | Log a payment |
| PATCH | /api/payments/:id/confirm | Confirm payment (admin) |
| PATCH | /api/payments/:id/miss | Mark missed (admin) |
| GET | /api/notifications | My notifications |
| GET | /api/reports/summary | My summary stats |
| GET | /api/reports/group/:id | Group report (admin) |

---

## 🔧 Tech Stack
- **Frontend:** Pure HTML, CSS, JavaScript (single file)
- **Backend:** Node.js + Express.js
- **Auth:** JWT + bcrypt password hashing
- **Charts:** Chart.js (CDN)

---

## 🗄️ Connect Real Database (PostgreSQL)
Replace the in-memory arrays in `server.js` with:
```bash
npm install pg
```
Then replace each array with SQL queries using the `pg` package.

---

## 💡 Development Tip
For auto-reload during development:
```bash
npm run dev
```
(Uses nodemon — restarts server on file save)
