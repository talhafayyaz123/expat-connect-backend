// src/utilities/socket.ts
import { Server, Socket } from "socket.io";
import { Server as HTTPServer } from "http";

let io: Server;

export function initSocket(server: HTTPServer): Server {
  io = new Server(server, {
    cors: {
      origin: ["http://localhost:3004"],
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket: Socket) => {
    console.log("A user connected:", socket.id);

    socket.on("register-user", ({ userId }: { userId: string }) => {
      console.log(`Registering user socket to room: ${userId}`);
      socket.join(userId);
     // console.log("Joined rooms:", Array.from(socket.rooms));
    });

    socket.on("regulatory-compliance-registered", (data: any) => {
      console.log("Regulatory compliance registered:", data.createdBy);
      io.to(data.createdBy).emit("regulatory-compliance-notification", {
        createdBy: data.createdBy,
        message: data.complianceStatus,
      });
    });

    socket.on("message", (data: any) => {
      console.log("Received message:", data);
      io.emit("message", data);
    });

    socket.on(
      "compliance-status-update",
      ({ to, type }: { to: string; type: string }) => {
        console.log("Received compliance-status-update:", { to, type });
        io.to(to).emit("update-compliance-notification", { type });
      }
    );

       socket.on(
      "message_sent",
      ({
        to_user_id,
        conversation_id,
        from_user_id,
        text
      }: {
        to_user_id: string;
        conversation_id: string;
        from_user_id: string;
        text: string;
      }) => {
        console.log("message_sent received:", {
          to_user_id,
          conversation_id,
          from_user_id,text
        });
        io.to(to_user_id).emit("message_received_notification", {
          from_user_id,
          conversation_id,
        });
      }
    );

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  return io;
}

export function getIO(): Server {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
}
