const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

/* 🔐 Store connected users */
const users = {}; 
// socket.id => username

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  /* ✅ USER JOINS WITH NAME */
  socket.on("join_user", (username) => {
    users[socket.id] = username;

    console.log(`User connected: ${username} (${socket.id})`);

    // Optional: send updated user list to everyone
    io.emit("users_list", users);
  });

  /* 💬 MESSAGE */
  socket.on("send_message", (data) => {
    socket.broadcast.emit("receive_message", data);
  });

  /* ❌ DISCONNECT */
  socket.on("disconnect", () => {
    const username = users[socket.id];
    console.log(`User disconnected: ${username} (${socket.id})`);

    delete users[socket.id];

    // Optional: update user list
    io.emit("users_list", users);
  });
});

server.listen(5000, () => {
  console.log("Server running on port 5000");
});
