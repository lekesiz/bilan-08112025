import { useEffect, useState, useRef } from "react";
import { useSocket, Message } from "@/hooks/useSocket";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Send, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatBoxProps {
  bilanId: number;
  recipientId: number;
  recipientName: string;
  currentUserId: number;
}

export function ChatBox({ bilanId, recipientId, recipientName, currentUserId }: ChatBoxProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const { isConnected, onlineUsers, sendMessage, markAsRead, startTyping, stopTyping, on, off } = useSocket();

  // Charger l'historique des messages
  const { data: messageHistory } = trpc.messages.list.useQuery({ bilanId });

  useEffect(() => {
    if (messageHistory) {
      setMessages(messageHistory as Message[]);
    }
  }, [messageHistory]);

  // Écouter les nouveaux messages
  useEffect(() => {
    const handleNewMessage = (message: Message) => {
      setMessages((prev) => [...prev, message]);
      
      // Marquer comme lu si c'est pour nous
      if (message.destinataireId === currentUserId) {
        markAsRead(message.id);
      }
      
      // Scroll vers le bas
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    };

    const handleMessageSent = (message: Message) => {
      setMessages((prev) => [...prev, message]);
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    };

    const handleMessageRead = (data: { messageId: number }) => {
      setMessages((prev) =>
        prev.map((msg) => (msg.id === data.messageId ? { ...msg, lu: true } : msg))
      );
    };

    const handleTypingStart = (data: { userId: number }) => {
      if (data.userId === recipientId) {
        setIsTyping(true);
      }
    };

    const handleTypingStop = (data: { userId: number }) => {
      if (data.userId === recipientId) {
        setIsTyping(false);
      }
    };

    on("message:received", handleNewMessage);
    on("message:sent", handleMessageSent);
    on("message:read", handleMessageRead);
    on("typing:start", handleTypingStart);
    on("typing:stop", handleTypingStop);

    return () => {
      off("message:received", handleNewMessage);
      off("message:sent", handleMessageSent);
      off("message:read", handleMessageRead);
      off("typing:start", handleTypingStart);
      off("typing:stop", handleTypingStop);
    };
  }, [recipientId, currentUserId, on, off, markAsRead]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !isConnected) return;

    sendMessage(recipientId, newMessage.trim(), bilanId);
    setNewMessage("");
    stopTyping(recipientId);
  };

  const handleTyping = (value: string) => {
    setNewMessage(value);

    // Notifier que l'utilisateur est en train de taper
    if (value.trim()) {
      startTyping(recipientId);

      // Arrêter la notification après 3 secondes d'inactivité
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping(recipientId);
      }, 3000);
    } else {
      stopTyping(recipientId);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const isRecipientOnline = onlineUsers.has(recipientId);

  return (
    <Card className="flex flex-col h-[600px]">
      <CardHeader className="border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>{recipientName.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">{recipientName}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Circle
                  className={cn(
                    "w-2 h-2 fill-current",
                    isRecipientOnline ? "text-green-500" : "text-gray-400"
                  )}
                />
                <span className="text-xs text-muted-foreground">
                  {isRecipientOnline ? "En ligne" : "Hors ligne"}
                </span>
              </div>
            </div>
          </div>
          <Badge variant={isConnected ? "default" : "secondary"}>
            {isConnected ? "Connecté" : "Déconnecté"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((message) => {
              const isOwn = message.expediteurId === currentUserId;
              return (
                <div
                  key={message.id}
                  className={cn("flex gap-2", isOwn ? "justify-end" : "justify-start")}
                >
                  {!isOwn && (
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="text-xs">
                        {message.expediteurName?.charAt(0).toUpperCase() || "?"}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      "max-w-[70%] rounded-lg px-4 py-2",
                      isOwn
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap break-words">{message.contenu}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs opacity-70">
                        {new Date(message.createdAt).toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {isOwn && message.lu && (
                        <span className="text-xs opacity-70">✓✓</span>
                      )}
                    </div>
                  </div>
                  {isOwn && (
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="text-xs">Moi</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              );
            })}
            {isTyping && (
              <div className="flex gap-2 items-center text-sm text-muted-foreground">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="text-xs">
                    {recipientName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="italic">{recipientName} est en train d'écrire...</span>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        <div className="border-t p-4">
          <div className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => handleTyping(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Écrivez votre message..."
              disabled={!isConnected}
              className="flex-1"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || !isConnected}
              size="icon"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
