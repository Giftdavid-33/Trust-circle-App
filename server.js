// ══════════════════════════════════════════════════════════════
// TRUSTCIRCLE - Node.js + Express Backend
// Run: node server.js
// ══════════════════════════════════════════════════════════════

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "trustcircle_secret_key_2026";

// ── MIDDLEWARE ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname))); // serve index.html

// ── IN-MEMORY DB (Replace with PostgreSQL in production) ────
let users = [
  { id: "TC-100001", fullName: "Adaeze Okonkwo", email: "adaeze@email.com", phone: "0812 345 6789", passwordHash: bcrypt.hashSync("password123", 10), trustScore: 92, role: "admin", plan: "premium", createdAt: "2025-09-01" },
  { id: "TC-100002", fullName: "Emeka Nwosu", email: "emeka@email.com", phone: "0803 456 7890", passwordHash: bcrypt.hashSync("password123", 10), trustScore: 78, role: "member", plan: "starter", createdAt: "2025-09-05" },
  { id: "TC-100003", fullName: "Fatima Bello", email: "fatima@email.com", phone: "0901 567 8901", passwordHash: bcrypt.hashSync("password123", 10), trustScore: 85, role: "member", plan: "starter", createdAt: "2025-09-10" },
  { id: "TC-100004", fullName: "Chidi Eze", email: "chidi@email.com", phone: "0705 678 9012", passwordHash: bcrypt.hashSync("password123", 10), trustScore: 60, role: "member", plan: "starter", createdAt: "2025-09-15" },
  { id: "TC-100005", fullName: "Ngozi Adeyemi", email: "ngozi@email.com", phone: "0816 789 0123", passwordHash: bcrypt.hashSync("password123", 10), trustScore: 95, role: "member", plan: "premium", createdAt: "2025-09-20" },
];

let groups = [
  { id: "GRP-001", groupName: "Office Savings Circle", adminId: "TC-100001", contributionAmount: 20000, contributionFrequency: "Monthly", rotationOrder: ["TC-100001","TC-100002","TC-100003"], status: "active", nextPayout: "2026-03-15", createdAt: "2025-10-01" },
  { id: "GRP-002", groupName: "Faith Assembly Ajo", adminId: "TC-100001", contributionAmount: 10000, contributionFrequency: "Weekly", rotationOrder: ["TC-100002","TC-100001"], status: "active", nextPayout: "2026-03-01", createdAt: "2025-10-15" },
  { id: "GRP-003", groupName: "Market Women Esusu", adminId: "TC-100003", contributionAmount: 5000, contributionFrequency: "Weekly", rotationOrder: ["TC-100003","TC-100004","TC-100005"], status: "active", nextPayout: "2026-03-08", createdAt: "2025-11-01" },
];

let groupMembers = [
  { id: "GM-001", groupId: "GRP-001", userId: "TC-100001", status: "active", lastPaidDate: "2026-02-14" },
  { id: "GM-002", groupId: "GRP-001", userId: "TC-100002", status: "active", lastPaidDate: "2026-02-15" },
  { id: "GM-003", groupId: "GRP-001", userId: "TC-100003", status: "active", lastPaidDate: null },
  { id: "GM-004", groupId: "GRP-001", userId: "TC-100004", status: "active", lastPaidDate: null },
  { id: "GM-005", groupId: "GRP-002", userId: "TC-100001", status: "active", lastPaidDate: "2026-02-22" },
  { id: "GM-006", groupId: "GRP-002", userId: "TC-100005", status: "active", lastPaidDate: "2026-02-20" },
  { id: "GM-007", groupId: "GRP-003", userId: "TC-100003", status: "active", lastPaidDate: "2026-02-19" },
];

let payments = [
  { id: "PAY-001", groupId: "GRP-001", userId: "TC-100001", amount: 20000, dueDate: "2026-02-15", status: "paid", latePenalty: 0, paidDate: "2026-02-14" },
  { id: "PAY-002", groupId: "GRP-001", userId: "TC-100002", amount: 20000, dueDate: "2026-02-15", status: "paid", latePenalty: 0, paidDate: "2026-02-15" },
  { id: "PAY-003", groupId: "GRP-001", userId: "TC-100003", amount: 20000, dueDate: "2026-02-15", status: "missed", latePenalty: 2000, paidDate: null },
  { id: "PAY-004", groupId: "GRP-001", userId: "TC-100004", amount: 20000, dueDate: "2026-02-15", status: "pending", latePenalty: 0, paidDate: null },
  { id: "PAY-005", groupId: "GRP-002", userId: "TC-100001", amount: 10000, dueDate: "2026-02-22", status: "paid", latePenalty: 0, paidDate: "2026-02-22" },
  { id: "PAY-006", groupId: "GRP-002", userId: "TC-100005", amount: 10000, dueDate: "2026-02-22", status: "paid", latePenalty: 0, paidDate: "2026-02-20" },
  { id: "PAY-007", groupId: "GRP-003", userId: "TC-100003", amount: 5000, dueDate: "2026-02-20", status: "paid", latePenalty: 0, paidDate: "2026-02-19" },
];

let notifications = [];
let idCounters = { user: 100006, group: 4, gm: 8, pay: 8, notif: 1 };

// ── HELPERS ─────────────────────────────────────────────────
function generateId(prefix, counter) {
  return `${prefix}-${String(counter).padStart(6,"0")}`;
}

function generateUserId() {
  return `TC-${String(idCounters.user++).padStart(6,"0")}`;
}

function updateTrustScore(userId) {
  const userPayments = payments.filter(p => p.userId === userId);
  if (userPayments.length === 0) return;
  const paid = userPayments.filter(p => p.status === "paid").length;
  const score = Math.round((paid / userPayments.length) * 100);
  const user = users.find(u => u.id === userId);
  if (user) user.trustScore = Math.min(100, Math.max(0, score));
}

// ── AUTH MIDDLEWARE ──────────────────────────────────────────
function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

// ══════════════════════════════════════════════════════════════
// AUTH ROUTES
// ══════════════════════════════════════════════════════════════

// POST /api/auth/register
app.post("/api/auth/register", async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;
    if (!fullName || !email || !phone || !password)
      return res.status(400).json({ error: "All fields are required" });
    if (users.find(u => u.email === email))
      return res.status(409).json({ error: "Email already registered" });
    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = {
      id: generateUserId(), fullName, email, phone, passwordHash,
      trustScore: 0, role: "member", plan: "starter",
      createdAt: new Date().toISOString().split("T")[0]
    };
    users.push(newUser);
    const token = jwt.sign({ userId: newUser.id }, JWT_SECRET, { expiresIn: "7d" });
    const { passwordHash: _, ...safeUser } = newUser;
    res.status(201).json({ message: "Registration successful", token, user: safeUser });
  } catch (err) {
    res.status(500).json({ error: "Registration failed" });
  }
});

// POST /api/auth/login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email);
    if (!user) return res.status(401).json({ error: "Invalid email or password" });
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: "Invalid email or password" });
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
    const { passwordHash: _, ...safeUser } = user;
    res.json({ message: "Login successful", token, user: safeUser });
  } catch {
    res.status(500).json({ error: "Login failed" });
  }
});

// ══════════════════════════════════════════════════════════════
// USER ROUTES
// ══════════════════════════════════════════════════════════════

// GET /api/users/me
app.get("/api/users/me", authenticate, (req, res) => {
  const user = users.find(u => u.id === req.userId);
  if (!user) return res.status(404).json({ error: "User not found" });
  const { passwordHash: _, ...safeUser } = user;
  res.json(safeUser);
});

// PUT /api/users/me
app.put("/api/users/me", authenticate, (req, res) => {
  const user = users.find(u => u.id === req.userId);
  if (!user) return res.status(404).json({ error: "User not found" });
  const { fullName, phone } = req.body;
  if (fullName) user.fullName = fullName;
  if (phone) user.phone = phone;
  const { passwordHash: _, ...safeUser } = user;
  res.json({ message: "Profile updated", user: safeUser });
});

// GET /api/users — admin only: all users
app.get("/api/users", authenticate, (req, res) => {
  const requester = users.find(u => u.id === req.userId);
  if (!requester || requester.role !== "admin")
    return res.status(403).json({ error: "Admin access required" });
  res.json(users.map(({ passwordHash: _, ...u }) => u));
});

// ══════════════════════════════════════════════════════════════
// GROUP ROUTES
// ══════════════════════════════════════════════════════════════

// GET /api/groups — groups I belong to
app.get("/api/groups", authenticate, (req, res) => {
  const myGroupIds = groupMembers.filter(gm => gm.userId === req.userId).map(gm => gm.groupId);
  const myGroups = groups.filter(g => myGroupIds.includes(g.id) || g.adminId === req.userId);
  const enriched = myGroups.map(g => {
    const memberCount = groupMembers.filter(gm => gm.groupId === g.id && gm.status === "active").length;
    const groupPayments = payments.filter(p => p.groupId === g.id);
    const totalContributed = groupPayments.filter(p => p.status === "paid").reduce((s, p) => s + p.amount, 0);
    return { ...g, memberCount, totalContributed };
  });
  res.json(enriched);
});

// POST /api/groups — create a group
app.post("/api/groups", authenticate, (req, res) => {
  const { groupName, contributionAmount, contributionFrequency } = req.body;
  if (!groupName || !contributionAmount)
    return res.status(400).json({ error: "groupName and contributionAmount are required" });
  const newGroup = {
    id: `GRP-${String(idCounters.group++).padStart(3,"0")}`,
    groupName, adminId: req.userId,
    contributionAmount: Number(contributionAmount),
    contributionFrequency: contributionFrequency || "Monthly",
    rotationOrder: [req.userId], status: "active",
    nextPayout: null, createdAt: new Date().toISOString().split("T")[0]
  };
  groups.push(newGroup);
  // auto-add admin as member
  groupMembers.push({ id: `GM-${String(idCounters.gm++).padStart(3,"0")}`, groupId: newGroup.id, userId: req.userId, status: "active", lastPaidDate: null });
  res.status(201).json({ message: "Group created", group: newGroup });
});

// GET /api/groups/:id
app.get("/api/groups/:id", authenticate, (req, res) => {
  const group = groups.find(g => g.id === req.params.id);
  if (!group) return res.status(404).json({ error: "Group not found" });
  const members = groupMembers.filter(gm => gm.groupId === group.id).map(gm => {
    const user = users.find(u => u.id === gm.userId);
    const { passwordHash: _, ...safeUser } = user || {};
    return { ...gm, user: safeUser };
  });
  const groupPayments = payments.filter(p => p.groupId === group.id);
  const totalContributed = groupPayments.filter(p => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  res.json({ ...group, members, payments: groupPayments, totalContributed });
});

// POST /api/groups/:id/join — join via invite
app.post("/api/groups/:id/join", authenticate, (req, res) => {
  const group = groups.find(g => g.id === req.params.id);
  if (!group) return res.status(404).json({ error: "Group not found" });
  const alreadyMember = groupMembers.find(gm => gm.groupId === group.id && gm.userId === req.userId);
  if (alreadyMember) return res.status(409).json({ error: "Already a member" });
  const newMember = { id: `GM-${String(idCounters.gm++).padStart(3,"0")}`, groupId: group.id, userId: req.userId, status: "active", lastPaidDate: null };
  groupMembers.push(newMember);
  group.rotationOrder.push(req.userId);
  res.json({ message: "Joined group successfully", member: newMember });
});

// DELETE /api/groups/:id/members/:userId — remove member (admin only)
app.delete("/api/groups/:id/members/:userId", authenticate, (req, res) => {
  const group = groups.find(g => g.id === req.params.id);
  if (!group) return res.status(404).json({ error: "Group not found" });
  if (group.adminId !== req.userId) return res.status(403).json({ error: "Admin only" });
  const idx = groupMembers.findIndex(gm => gm.groupId === group.id && gm.userId === req.params.userId);
  if (idx === -1) return res.status(404).json({ error: "Member not found" });
  groupMembers[idx].status = "inactive";
  res.json({ message: "Member removed" });
});

// ══════════════════════════════════════════════════════════════
// PAYMENT ROUTES
// ══════════════════════════════════════════════════════════════

// GET /api/payments — all payments for current user
app.get("/api/payments", authenticate, (req, res) => {
  const { groupId, status } = req.query;
  let result = payments.filter(p => p.userId === req.userId);
  if (groupId) result = result.filter(p => p.groupId === groupId);
  if (status) result = result.filter(p => p.status === status);
  // Enrich with group name
  const enriched = result.map(p => {
    const group = groups.find(g => g.id === p.groupId);
    return { ...p, groupName: group?.groupName || "" };
  });
  res.json(enriched);
});

// GET /api/payments/group/:groupId — all payments in a group (admin or member)
app.get("/api/payments/group/:groupId", authenticate, (req, res) => {
  const group = groups.find(g => g.id === req.params.groupId);
  if (!group) return res.status(404).json({ error: "Group not found" });
  const isMember = groupMembers.find(gm => gm.groupId === group.id && gm.userId === req.userId && gm.status === "active");
  if (!isMember && group.adminId !== req.userId)
    return res.status(403).json({ error: "Access denied" });
  const result = payments.filter(p => p.groupId === req.params.groupId).map(p => {
    const user = users.find(u => u.id === p.userId);
    return { ...p, userName: user?.fullName || "" };
  });
  res.json(result);
});

// POST /api/payments — create/log a payment
app.post("/api/payments", authenticate, (req, res) => {
  const { groupId, amount, dueDate } = req.body;
  if (!groupId || !amount || !dueDate)
    return res.status(400).json({ error: "groupId, amount, and dueDate are required" });
  const group = groups.find(g => g.id === groupId);
  if (!group) return res.status(404).json({ error: "Group not found" });
  const newPayment = {
    id: `PAY-${String(idCounters.pay++).padStart(3,"0")}`,
    groupId, userId: req.userId,
    amount: Number(amount), dueDate, status: "pending",
    latePenalty: 0, paidDate: null
  };
  payments.push(newPayment);
  res.status(201).json({ message: "Payment logged", payment: newPayment });
});

// PATCH /api/payments/:id/confirm — admin confirms a payment
app.patch("/api/payments/:id/confirm", authenticate, (req, res) => {
  const payment = payments.find(p => p.id === req.params.id);
  if (!payment) return res.status(404).json({ error: "Payment not found" });
  const group = groups.find(g => g.id === payment.groupId);
  if (!group || group.adminId !== req.userId)
    return res.status(403).json({ error: "Admin only" });
  payment.status = "paid";
  payment.paidDate = new Date().toISOString().split("T")[0];
  // Update member's last paid date
  const member = groupMembers.find(gm => gm.groupId === payment.groupId && gm.userId === payment.userId);
  if (member) member.lastPaidDate = payment.paidDate;
  // Update trust score
  updateTrustScore(payment.userId);
  res.json({ message: "Payment confirmed", payment });
});

// PATCH /api/payments/:id/miss — admin marks payment as missed
app.patch("/api/payments/:id/miss", authenticate, (req, res) => {
  const payment = payments.find(p => p.id === req.params.id);
  if (!payment) return res.status(404).json({ error: "Payment not found" });
  const group = groups.find(g => g.id === payment.groupId);
  if (!group || group.adminId !== req.userId)
    return res.status(403).json({ error: "Admin only" });
  payment.status = "missed";
  payment.latePenalty = Math.round(payment.amount * 0.1); // 10% penalty
  updateTrustScore(payment.userId);
  res.json({ message: "Payment marked as missed", payment });
});

// ══════════════════════════════════════════════════════════════
// NOTIFICATIONS ROUTES
// ══════════════════════════════════════════════════════════════

// GET /api/notifications
app.get("/api/notifications", authenticate, (req, res) => {
  const userNotifs = notifications.filter(n => n.userId === req.userId).sort((a,b) => new Date(b.sentAt) - new Date(a.sentAt));
  res.json(userNotifs);
});

// PATCH /api/notifications/:id/read
app.patch("/api/notifications/:id/read", authenticate, (req, res) => {
  const notif = notifications.find(n => n.id === req.params.id && n.userId === req.userId);
  if (!notif) return res.status(404).json({ error: "Notification not found" });
  notif.read = true;
  res.json({ message: "Marked as read", notification: notif });
});

// ══════════════════════════════════════════════════════════════
// REPORTS / ANALYTICS
// ══════════════════════════════════════════════════════════════

// GET /api/reports/summary
app.get("/api/reports/summary", authenticate, (req, res) => {
  const myGroupIds = groupMembers.filter(gm => gm.userId === req.userId).map(gm => gm.groupId);
  const myGroups = groups.filter(g => myGroupIds.includes(g.id) || g.adminId === req.userId);
  const myPayments = payments.filter(p => p.userId === req.userId);
  const totalContributed = myPayments.filter(p => p.status === "paid").reduce((s,p) => s+p.amount, 0);
  const totalPending   = myPayments.filter(p => p.status === "pending").reduce((s,p) => s+p.amount, 0);
  const totalMissed    = myPayments.filter(p => p.status === "missed").reduce((s,p) => s+p.amount, 0);
  const user = users.find(u => u.id === req.userId);
  res.json({
    totalGroups: myGroups.length,
    totalContributed, totalPending, totalMissed,
    trustScore: user?.trustScore || 0,
    paidCount:    myPayments.filter(p=>p.status==="paid").length,
    pendingCount: myPayments.filter(p=>p.status==="pending").length,
    missedCount:  myPayments.filter(p=>p.status==="missed").length,
  });
});

// GET /api/reports/group/:groupId
app.get("/api/reports/group/:groupId", authenticate, (req, res) => {
  const group = groups.find(g => g.id === req.params.groupId);
  if (!group) return res.status(404).json({ error: "Group not found" });
  if (group.adminId !== req.userId)
    return res.status(403).json({ error: "Admin only" });
  const groupPayments = payments.filter(p => p.groupId === group.id);
  const memberStats = groupMembers.filter(gm => gm.groupId === group.id && gm.status === "active").map(gm => {
    const user = users.find(u => u.id === gm.userId);
    const userPayments = groupPayments.filter(p => p.userId === gm.userId);
    return {
      userId: gm.userId, name: user?.fullName,
      trustScore: user?.trustScore,
      paid: userPayments.filter(p=>p.status==="paid").length,
      missed: userPayments.filter(p=>p.status==="missed").length,
      pending: userPayments.filter(p=>p.status==="pending").length,
      totalPaid: userPayments.filter(p=>p.status==="paid").reduce((s,p)=>s+p.amount,0),
    };
  });
  const totalContributed = groupPayments.filter(p=>p.status==="paid").reduce((s,p)=>s+p.amount,0);
  res.json({ group, memberStats, totalContributed, paymentCount: groupPayments.length });
});

// ══════════════════════════════════════════════════════════════
// SERVE FRONTEND
// ══════════════════════════════════════════════════════════════
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ══════════════════════════════════════════════════════════════
// START SERVER
// ══════════════════════════════════════════════════════════════
app.listen(PORT, () => {
  console.log(`\n✅ TrustCircle Server running at http://localhost:${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
  console.log(`\n📋 API ENDPOINTS:`);
  console.log(`  POST   /api/auth/register`);
  console.log(`  POST   /api/auth/login`);
  console.log(`  GET    /api/users/me`);
  console.log(`  PUT    /api/users/me`);
  console.log(`  GET    /api/groups`);
  console.log(`  POST   /api/groups`);
  console.log(`  GET    /api/groups/:id`);
  console.log(`  POST   /api/groups/:id/join`);
  console.log(`  GET    /api/payments`);
  console.log(`  POST   /api/payments`);
  console.log(`  PATCH  /api/payments/:id/confirm`);
  console.log(`  PATCH  /api/payments/:id/miss`);
  console.log(`  GET    /api/notifications`);
  console.log(`  GET    /api/reports/summary`);
  console.log(`  GET    /api/reports/group/:groupId`);
  console.log(`\n🔑 Default test login: adaeze@email.com / password123\n`);
});
