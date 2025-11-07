import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import Cookies from "js-cookie";
import { COOKIE_NAME } from "@/const";

export interface Message {
  id: number;
  expediteurId: number;
  destinataireId: number;
  bilanId: number;
  contenu: string;
  lu: boolean | null;
  createdAt: Date;
  expediteurName?: string | null;
  expediteurEmail?: string | null;
}

export interface SocketEvents {
  "message:received": (message: Message) => void;
  "message:sent": (message: Message) => void;
  "message:read": (data: { messageId: number }) => void;
  "user:online": (data: { userId: number }) => void;
  "user:offline": (data: { userId: number }) => void;
  "typing:start": (data: { userId: number }) => void;
  "typing:stop": (data: { userId: number }) => void;
  error: (data: { message: string }) => void;
}

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Set<number>>(new Set());

  useEffect(() => {
    const token = Cookies.get(COOKIE_NAME);
    if (!token) {
      return;
    }

    // Créer la connexion Socket.io
    const socket = io({
      path: "/socket.io/",
      auth: {
        token,
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket.io connected");
      setIsConnected(true);
    });

    socket.on("disconnect", () => {
      console.log("Socket.io disconnected");
      setIsConnected(false);
    });

    socket.on("user:online", (data) => {
      setOnlineUsers((prev) => new Set(prev).add(data.userId));
    });

    socket.on("user:offline", (data) => {
      setOnlineUsers((prev) => {
        const newSet = new Set(prev);
        newSet.delete(data.userId);
        return newSet;
      });
    });

    socket.on("error", (data) => {
      console.error("Socket error:", data.message);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const sendMessage = (recipientId: number, content: string, bilanId: number) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("message:send", { recipientId, content, bilanId });
    }
  };

  const markAsRead = (messageId: number) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("message:read", { messageId });
    }
  };

  const startTyping = (recipientId: number) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("typing:start", { recipientId });
    }
  };

  const stopTyping = (recipientId: number) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("typing:stop", { recipientId });
    }
  };

  const on = <K extends keyof SocketEvents>(event: K, handler: SocketEvents[K]) => {
    if (socketRef.current) {
      socketRef.current.on(event, handler as any);
    }
  };

  const off = <K extends keyof SocketEvents>(event: K, handler?: SocketEvents[K]) => {
    if (socketRef.current) {
      socketRef.current.off(event, handler as any);
    }
  };

  return {
    socket: socketRef.current,
    isConnected,
    onlineUsers,
    sendMessage,
    markAsRead,
    startTyping,
    stopTyping,
    on,
    off,
  };
}
