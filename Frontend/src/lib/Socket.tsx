import { io, Socket } from "socket.io-client";
const FILE_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000";
export const socket: Socket = io(FILE_BASE_URL, {
    autoConnect: false,
    withCredentials: true,
});