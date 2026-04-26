const express = require("express");
const fs = require("fs");

const app = express();

app.use(express.static("public"));
app.use(express.json());

// ================= CONFIG =================
const DB_FILE = "users.json";

let MAX_DB_USERS = 3;        // dynamic (will increase)
const MAX_ACTIVE_USERS = 2;

// ================= STATES =================
let activeUsers = 0;

let dbStatus = "SAFE";
let serverStatus = "SAFE";

let lastIssues = [];

// ================= DATABASE =================
function loadUsers() {
  if (!fs.existsSync(DB_FILE)) return [];
  return JSON.parse(fs.readFileSync(DB_FILE));
}

function saveUsers(users) {
  fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2));
}

// ================= REGISTER =================
app.post("/register", (req, res) => {
  const { username, password } = req.body;

  let users = loadUsers();

  const exists = users.find(u => u.username === username);
  if (exists) {
    return res.json({ status: "exists" });
  }

  // 🔴 OVERLOAD CONDITION
  if (users.length >= MAX_DB_USERS) {

    dbStatus = "OVERLOAD";
    lastIssues = ["Database Overload (Too many users)"];

    console.log("⚠ Database overload!");

    // 🔄 EXPAND DATABASE
    setTimeout(() => {
      dbStatus = "RECOVERING";
      console.log("🔄 Expanding database...");

      setTimeout(() => {
        MAX_DB_USERS += 2;  // 🔥 increase capacity
        dbStatus = "SAFE";
        lastIssues = [];

        console.log("✅ New DB Limit:", MAX_DB_USERS);

      }, 3000);

    }, 2000);

    return res.json({ status: "db_overload" });
  }

  // ✅ REGISTER USER
  users.push({ username, password });
  saveUsers(users);

  console.log(`✅ Registered: ${username}`);
  console.log(`👥 Users: ${users.length}/${MAX_DB_USERS}`);

  res.json({ status: "registered" });
});

// ================= LOGIN =================
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  let users = loadUsers();

  const user = users.find(
    u => u.username === username && u.password === password
  );

  if (!user) {
    return res.json({ status: "not_found" });
  }

  res.json({ status: "success" });
});

// ================= GAME JOIN =================
app.get("/join", (req, res) => {

  if (serverStatus === "OVERLOAD") {
    return res.json({ status: "overload" });
  }

  activeUsers++;

  if (activeUsers > MAX_ACTIVE_USERS) {

    serverStatus = "OVERLOAD";
    lastIssues.push("Server Overload (Too many players)");

    console.log("⚠ Server overload!");

    setTimeout(() => {
      serverStatus = "RECOVERING";

      setTimeout(() => {
        serverStatus = "SAFE";
        activeUsers = 0;
        lastIssues = [];

        console.log("✅ Server recovered");

      }, 3000);

    }, 2000);

    return res.json({ status: "overload" });
  }

  res.json({ status: "success" });
});

// ================= STATUS =================
app.get("/system-status", (req, res) => {
  res.json({
    dbStatus,
    serverStatus,
    maxUsers: MAX_DB_USERS,
    activeUsers,
    issues: lastIssues
  });
});

// ================= START =================
app.listen(3000, () => {
  console.log("🚀 Server running at http://localhost:3000");
});