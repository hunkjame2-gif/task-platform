const express = require("express");
const app = express();
const multer = require("multer");

app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

// DATA
let users = {};
let proofs = [];

// ADMIN
const ADMIN = {
  username: "admin",
  password: "1234"
};

// UPLOAD
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

// REGISTER
app.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (users[username]) {
    return res.json({ success: false });
  }

  users[username] = {
    password,
    points: 0,
    level: 1,
    money: 0
  };

  res.json({ success: true });
});

// LOGIN
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const user = users[username];

  if (!user || user.password !== password) {
    return res.json({ success: false });
  }

  res.json({
    success: true,
    points: user.points,
    level: user.level,
    money: user.money
  });
});

// SAVE
app.post("/save", (req, res) => {
  const { username, points, level, money } = req.body;

  if (users[username]) {
    users[username].points = points;
    users[username].level = level;
    users[username].money = money;
  }

  res.json({ success: true });
});

// UPLOAD PROOF
app.post("/upload-proof", upload.single("proof"), (req, res) => {
  proofs.push({
    username: req.body.username,
    file: req.file.filename,
    status: "pending"
  });

  res.json({ success: true });
});

// ADMIN LOGIN
app.post("/admin-login", (req, res) => {
  const { username, password } = req.body;

  if (username === ADMIN.username && password === ADMIN.password) {
    return res.json({ success: true });
  }

  res.json({ success: false });
});

// GET USERS
app.get("/users", (req, res) => {
  res.json(users);
});

// GET PROOFS
app.get("/proofs", (req, res) => {
  res.json(proofs);
});

// APPROVE
app.post("/approve-proof", (req, res) => {
  const { username } = req.body;

  if (users[username]) {
    users[username].level = 3;
  }

  proofs = proofs.map(p =>
    p.username === username ? { ...p, status: "approved" } : p
  );

  res.json({ success: true });
});

// START SERVER
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});