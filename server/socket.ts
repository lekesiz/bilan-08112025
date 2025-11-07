import { Server as SocketIOServer } from "socket.io";
import { Server as HTTPServer } from "http";
import { sdk } from "./_core/sdk";
import { getDb, getUserByOpenId } from "./db";
import { messages, users } from "../drizzle/schema";
import { eq, and, or, desc } from "drizzle-orm";

export function setupSocketIO(httpServer: HTTPServer) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.NODE_ENV === "development" ? "*" : false,
      credentials: true,
    },
    path: "/socket.io/",
  });

  // Middleware d'authentification
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error("Authentication error: No token provided"));
      }

      const payload = await sdk.verifySession(token);
      if (!payload?.openId) {
        return next(new Error("Authentication error: Invalid token"));
      }

      // Récupérer l'utilisateur depuis la base de données
      const user = await getUserByOpenId(payload.openId);
      if (!user) {
        return next(new Error("Authentication error: User not found"));
      }

      socket.data.openId = payload.openId;
      socket.data.userId = user.id;
      next();
    } catch (error) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", async (socket) => {
    console.log(`User connected: ${socket.data.userId}`);

    // Rejoindre la room personnelle de l'utilisateur
    socket.join(`user:${socket.data.userId}`);

    // Envoyer le statut en ligne aux autres utilisateurs
    socket.broadcast.emit("user:online", { userId: socket.data.userId });

    // Écouter les messages privés
    socket.on("message:send", async (data: { recipientId: number; content: string; bilanId: number }) => {
      try {
        const db = await getDb();
        if (!db) {
          socket.emit("error", { message: "Database not available" });
          return;
        }

        // Insérer le message dans la base de données
        const result = await db.insert(messages).values({
          expediteurId: socket.data.userId,
          destinataireId: data.recipientId,
          bilanId: data.bilanId,
          contenu: data.content,
          lu: false,
        });

        const messageId = Number((result as any).insertId);

        // Récupérer le message complet avec les infos de l'expéditeur
        const [fullMessage] = await db
          .select({
            id: messages.id,
            expediteurId: messages.expediteurId,
            destinataireId: messages.destinataireId,
            bilanId: messages.bilanId,
            contenu: messages.contenu,
            lu: messages.lu,
            createdAt: messages.createdAt,
            expediteurName: users.name,
            expediteurEmail: users.email,
          })
          .from(messages)
          .leftJoin(users, eq(messages.expediteurId, users.id))
          .where(eq(messages.id, messageId))
          .limit(1);

        // Envoyer au destinataire
        io.to(`user:${data.recipientId}`).emit("message:received", fullMessage);

        // Confirmer à l'expéditeur
        socket.emit("message:sent", fullMessage);
      } catch (error) {
        console.error("Error sending message:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // Marquer un message comme lu
    socket.on("message:read", async (data: { messageId: number }) => {
      try {
        const db = await getDb();
        if (!db) return;

        await db
          .update(messages)
          .set({ lu: true })
          .where(and(eq(messages.id, data.messageId), eq(messages.destinataireId, socket.data.userId)));

        // Notifier l'expéditeur que le message a été lu
        const [message] = await db
          .select()
          .from(messages)
          .where(eq(messages.id, data.messageId))
          .limit(1);

        if (message) {
          io.to(`user:${message.expediteurId}`).emit("message:read", { messageId: data.messageId });
        }
      } catch (error) {
        console.error("Error marking message as read:", error);
      }
    });

    // Notification de frappe en cours
    socket.on("typing:start", (data: { recipientId: number }) => {
      io.to(`user:${data.recipientId}`).emit("typing:start", { userId: socket.data.userId });
    });

    socket.on("typing:stop", (data: { recipientId: number }) => {
      io.to(`user:${data.recipientId}`).emit("typing:stop", { userId: socket.data.userId });
    });

    // Déconnexion
    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.data.userId}`);
      socket.broadcast.emit("user:offline", { userId: socket.data.userId });
    });
  });

  return io;
}
