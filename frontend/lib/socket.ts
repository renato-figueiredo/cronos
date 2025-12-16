import { io, Socket } from "socket.io-client";
import { useAuthStore } from "@/store/authStore";

let socket: Socket | null = null;

export const getSocket = () => {
    if (!socket) {
        let url = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
        // Remove /api suffix if present to connect to root namespace
        url = url.replace(/\/api\/?$/, '');

        console.log("Initializing socket connection to:", url);

        socket = io(url, {
            autoConnect: false,
            transports: ['websocket', 'polling'], // Try websocket first
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        socket.on("connect_error", (err) => {
            console.error("Socket connection error:", err.message);
        });

        socket.on("connect", () => {
            console.log("Socket connected successfully:", socket?.id);
        });
    }
    return socket;
};

export const connectSocket = () => {
    const socket = getSocket();
    const token = useAuthStore.getState().token;

    if (token) {
        socket.auth = { token };
        if (!socket.connected) {
            console.log("Connecting socket...");
            socket.connect();
        }
    } else {
        console.warn("Cannot connect socket: No token available");
    }

    return socket;
};

export const disconnectSocket = () => {
    if (socket) {
        console.log("Disconnecting socket...");
        socket.disconnect();
        socket = null;
    }
};
