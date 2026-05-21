const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

app.get("/", (req, res) => {
  res.send("Hello from server");
});


io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("send_message", (messageData) => {
    console.log(messageData);

    // Broadcast to all users
    io.emit("receive_message", messageData);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(5000, () => {
  console.log("Server is listening on http://localhost:5000");
});