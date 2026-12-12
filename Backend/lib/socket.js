import { Server } from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173"],
    credentials: true,
  },
});

// { userId: Set<socketId> } so multiple tabs/devices work
const userSocketMap = {};

export function getReceiverSocketId(userId) {
  return [...(userSocketMap[String(userId)] ?? [])];
}

io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;
    console.log("connected:", socket.id, "user:", userId);

    if (userId) {
        const key = String(userId);
        if (!userSocketMap[key]) userSocketMap[key] = new Set();
        userSocketMap[key].add(socket.id);
    }

    // io.emit() is used to send events to all the connected clients
    io.emit("getOnlineUsers", Object.keys(userSocketMap));


    socket.on("disconnect", () => {
        if (!userId) return;
        const key = String(userId);
        userSocketMap[key]?.delete(socket.id);
        if (userSocketMap[key]?.size === 0) delete userSocketMap[key];
    });
});

export { io, app, server };