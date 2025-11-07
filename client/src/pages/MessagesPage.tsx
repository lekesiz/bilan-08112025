import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ChatBox } from "@/components/ChatBox";
import { Search, MessageSquare, ArrowLeft, Circle } from "lucide-react";
import { Link } from "wouter";
import { APP_TITLE } from "@/const";
import { cn } from "@/lib/utils";
import { useSocket } from "@/hooks/useSocket";

interface Conversation {
  bilanId: number;
  bilanTitre: string;
  otherUserId: number;
  otherUserName: string;
  otherUserRole: string;
  lastMessage: string;
  lastMessageDate: Date;
  unreadCount: number;
}

export default function MessagesPage() {
  const { user, loading } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const { onlineUsers } = useSocket();

  // Récupérer tous les bilans de l'utilisateur
  const { data: bilans } = trpc.bilans.list.useQuery(undefined, { enabled: !!user });
  
  // Récupérer les messages non lus
  const { data: unreadCount } = trpc.messages.unreadCount.useQuery(undefined, { enabled: !!user });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Accès refusé</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Vous devez être connecté pour accéder à la messagerie.
            </p>
            <Link href="/">
              <Button className="w-full">Retour à l'accueil</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Construire la liste des conversations à partir des bilans
  const conversations: Conversation[] = (bilans || [])
    .filter((bilan: any) => {
      // Pour un bénéficiaire, afficher les bilans avec consultant
      if (user.role === 'beneficiaire') {
        return bilan.consultantId;
      }
      // Pour un consultant, afficher tous ses bilans
      if (user.role === 'consultant') {
        return bilan.beneficiaireId;
      }
      // Pour un admin, afficher tous les bilans
      return true;
    })
    .map((bilan: any) => {
      const otherUserId = user.role === 'beneficiaire' ? bilan.consultantId : bilan.beneficiaireId;
      const otherUserName = user.role === 'beneficiaire' 
        ? `Consultant ${bilan.consultantId}` 
        : `Bénéficiaire ${bilan.beneficiaireId}`;
      
      return {
        bilanId: bilan.id,
        bilanTitre: bilan.titre,
        otherUserId,
        otherUserName,
        otherUserRole: user.role === 'beneficiaire' ? 'consultant' : 'beneficiaire',
        lastMessage: "Aucun message",
        lastMessageDate: new Date(bilan.dateDebut || Date.now()),
        unreadCount: 0,
      };
    });

  // Filtrer les conversations selon la recherche
  const filteredConversations = conversations.filter((conv) =>
    conv.bilanTitre.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.otherUserName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* En-tête */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-primary">{APP_TITLE}</h1>
                <p className="text-sm text-muted-foreground">Messagerie</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {unreadCount && unreadCount > 0 && (
                <Badge variant="destructive">{unreadCount} non lu(s)</Badge>
              )}
              <span className="text-sm font-medium">{user.name}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          {/* Liste des conversations */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Conversations ({filteredConversations.length})
              </CardTitle>
              <div className="mt-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher une conversation..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-350px)]">
                {filteredConversations.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Aucune conversation trouvée</p>
                  </div>
                ) : (
                  <div className="divide-y">
                    {filteredConversations.map((conv) => {
                      const isOnline = onlineUsers.has(conv.otherUserId);
                      const isSelected = selectedConversation?.bilanId === conv.bilanId;
                      
                      return (
                        <button
                          key={conv.bilanId}
                          onClick={() => setSelectedConversation(conv)}
                          className={cn(
                            "w-full p-4 text-left hover:bg-muted/50 transition-colors",
                            isSelected && "bg-muted"
                          )}
                        >
                          <div className="flex items-start gap-3">
                            <div className="relative">
                              <Avatar>
                                <AvatarFallback>
                                  {conv.otherUserName.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <Circle
                                className={cn(
                                  "absolute bottom-0 right-0 w-3 h-3 fill-current border-2 border-white rounded-full",
                                  isOnline ? "text-green-500" : "text-gray-400"
                                )}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <p className="font-semibold text-sm truncate">
                                  {conv.otherUserName}
                                </p>
                                {conv.unreadCount > 0 && (
                                  <Badge variant="destructive" className="ml-2">
                                    {conv.unreadCount}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground truncate mb-1">
                                {conv.bilanTitre}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {conv.lastMessage}
                              </p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Zone de chat */}
          <div className="lg:col-span-2">
            {selectedConversation ? (
              <ChatBox
                bilanId={selectedConversation.bilanId}
                recipientId={selectedConversation.otherUserId}
                recipientName={selectedConversation.otherUserName}
                currentUserId={user.id}
              />
            ) : (
              <Card className="h-full flex items-center justify-center">
                <CardContent className="text-center">
                  <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-lg font-semibold mb-2">
                    Sélectionnez une conversation
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Choisissez une conversation dans la liste pour commencer à échanger
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
