const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files
app.use(express.static("public"));

// --- SQLite Setup ---
const dbPath = path.join(__dirname, "chat.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Error opening database:", err.message);
  } else {
    console.log("Connected to SQLite database.");
  }
});

// Create table if not exists
db.run(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    message TEXT,
    timestamp DATETIME DEFAULT (datetime('now'))
  )
`);

// --- Socket.IO Setup ---
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // Send previous chat messages on new connection
  db.all(`SELECT * FROM messages ORDER BY id ASC`, [], (err, rows) => {
    if (!err) {
      rows.forEach((row) => {
        socket.emit("chatMessage", `${row.timestamp} - ${row.message}`);
      });
    }
  });

  // Listen for chat messages
  socket.on("chatMessage", (msg) => {
    // Save to DB
    db.run(`INSERT INTO messages (message) VALUES (?)`, [msg], function (err) {
      if (err) {
        return console.error("DB insert error:", err.message);
      }
      console.log(`Message stored with ID: ${this.lastID}`);
    });

    // Broadcast message
    io.emit("chatMessage", `${new Date().toLocaleTimeString()} - ${msg}`);
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Start server
const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
