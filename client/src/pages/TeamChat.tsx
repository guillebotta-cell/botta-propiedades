import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  ArrowLeft,
  Send,
  MessageSquare,
  Users,
  Search,
  Check,
  CheckCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ConversationData {
  partner: {
    id: number;
    name: string | null;
    email: string | null;
    role: string;
  };
  lastMessage: {
    id: number;
    message: string;
    createdAt: Date;
  };
  unreadCount: number;
}

interface Message {
  id: number;
  senderId: number;
  receiverId: number;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

export default function TeamChat() {
  const [, navigate] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const utils = trpc.useUtils();

  const [selectedPartnerId, setSelectedPartnerId] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Queries
  const { data: conversations, isLoading: conversationsLoading } = trpc.team.getConversationList.useQuery(
    undefined,
    { enabled: !!user }
  );

  const { data: teamMembers } = trpc.team.getMembers.useQuery(
    undefined,
    { enabled: !!user && (user.role === "team_leader" || user.role === "admin") }
  );

  const { data: messages, isLoading: messagesLoading, refetch: refetchMessages } = trpc.team.getConversation.useQuery(
    { partnerId: selectedPartnerId!, limit: 100 },
    { enabled: !!selectedPartnerId }
  );

  const { data: unreadCount } = trpc.team.getUnreadCount.useQuery(undefined, {
    enabled: !!user,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Mutations
  const sendMessageMutation = trpc.team.sendMessage.useMutation({
    onSuccess: () => {
      setNewMessage("");
      refetchMessages();
      utils.team.getConversationList.invalidate();
    },
    onError: (error) => {
      toast.error("Error al enviar mensaje", { description: error.message });
    },
  });

  const markAsReadMutation = trpc.team.markAsRead.useMutation({
    onSuccess: () => {
      utils.team.getConversationList.invalidate();
      utils.team.getUnreadCount.invalidate();
    },
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Mark messages as read when selecting a conversation
  useEffect(() => {
    if (selectedPartnerId) {
      markAsReadMutation.mutate({ senderId: selectedPartnerId });
    }
  }, [selectedPartnerId]);

  // Filter conversations by search
  const filteredConversations = conversations?.filter((conv: ConversationData) =>
    (conv.partner?.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (conv.partner?.email || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get available team members to start new conversations
  const availableMembers = teamMembers?.filter((member: any) => 
    member.id !== user?.id &&
    !conversations?.some((conv: ConversationData) => conv.partner?.id === member.id)
  );

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedPartnerId) return;
    sendMessageMutation.mutate({
      receiverId: selectedPartnerId,
      message: newMessage.trim(),
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date | string) => {
    const d = new Date(date);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return d.toLocaleTimeString("es-UY", { hour: "2-digit", minute: "2-digit" });
    } else if (diffDays === 1) {
      return "Ayer";
    } else if (diffDays < 7) {
      return d.toLocaleDateString("es-UY", { weekday: "short" });
    } else {
      return d.toLocaleDateString("es-UY", { day: "2-digit", month: "short" });
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const conversationPartner = conversations?.find((c: any) => c.partner?.id === selectedPartnerId);
  const memberPartner = teamMembers?.find((m: any) => m.id === selectedPartnerId);
  
  const getPartnerName = () => {
    if (conversationPartner) return conversationPartner.partner?.name || "Usuario";
    if (memberPartner) return memberPartner.name || "Usuario";
    return "Usuario";
  };
  
  const getPartnerEmail = () => {
    if (conversationPartner) return conversationPartner.partner?.email || "";
    if (memberPartner) return memberPartner.email || "";
    return "";
  };
  
  const getPartnerAvatar = () => {
    if (conversationPartner) return null; // Avatar not available in partner data
    if (memberPartner) return null; // Avatar not available in member data
    return null;
  };

  // Loading state
  if (authLoading) {
    return (
      <div className="container py-8">
        <Skeleton className="h-8 w-64 mb-8" />
        <div className="grid md:grid-cols-3 gap-4 h-[600px]">
          <Skeleton className="h-full" />
          <Skeleton className="h-full md:col-span-2" />
        </div>
      </div>
    );
  }

  // Access control - allow all authenticated users to chat
  if (!user) {
    return (
      <div className="container py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-destructive">Acceso Denegado</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Debes iniciar sesión para acceder al chat.
            </p>
            <Button onClick={() => navigate("/")} variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver al inicio
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate("/team-stats")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-[#2E3376]">Chat de Equipo</h1>
          <p className="text-muted-foreground">Comunícate con los miembros de tu equipo</p>
        </div>
        {unreadCount && unreadCount > 0 && (
          <Badge variant="destructive" className="text-sm">
            {unreadCount} sin leer
          </Badge>
        )}
      </div>

      {/* Chat Container */}
      <div className="grid md:grid-cols-3 gap-4 h-[600px]">
        {/* Conversations List */}
        <Card className="md:col-span-1 flex flex-col">
          <CardHeader className="pb-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar conversación..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-hidden">
            <ScrollArea className="h-full">
              {conversationsLoading ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredConversations && filteredConversations.length > 0 ? (
                <div className="divide-y">
                  {filteredConversations.map((conv: ConversationData) => (
                    <button
                      key={conv.partner?.id}
                      onClick={() => setSelectedPartnerId(conv.partner?.id)}
                      className={cn(
                        "w-full p-3 flex items-center gap-3 hover:bg-muted/50 transition-colors text-left",
                        selectedPartnerId === conv.partner?.id && "bg-muted"
                      )}
                    >
                      <Avatar>
                        <AvatarFallback className="bg-[#2E3376] text-white">
                          {getInitials(conv.partner?.name || conv.partner?.email || "?")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-medium truncate">{conv.partner?.name || conv.partner?.email || "Usuario"}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatTime(conv.lastMessage?.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground truncate">
                          {conv.lastMessage?.message}
                        </p>
                      </div>
                      {conv.unreadCount > 0 && (
                        <Badge variant="destructive" className="rounded-full h-5 w-5 p-0 flex items-center justify-center">
                          {conv.unreadCount}
                        </Badge>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-muted-foreground">
                  <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No hay conversaciones</p>
                </div>
              )}

              {/* Available team members for new conversations */}
              {availableMembers && availableMembers.length > 0 && (
                <div className="border-t">
                  <div className="p-3 bg-muted/30">
                    <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      Iniciar nueva conversación
                    </span>
                  </div>
                  {availableMembers.map((member: any) => (
                    <button
                      key={member.id}
                      onClick={() => setSelectedPartnerId(member.id)}
                      className={cn(
                        "w-full p-3 flex items-center gap-3 hover:bg-muted/50 transition-colors text-left",
                        selectedPartnerId === member.id && "bg-muted"
                      )}
                    >
                      <Avatar>
                        <AvatarImage src={member.avatar || undefined} />
                        <AvatarFallback className="bg-gray-400 text-white">
                          {getInitials(member.name || member.email)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <span className="font-medium truncate block">
                          {member.name || "Sin nombre"}
                        </span>
                        <span className="text-sm text-muted-foreground truncate block">
                          {member.email}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="md:col-span-2 flex flex-col">
          {selectedPartnerId ? (
            <>
              {/* Chat Header */}
              <CardHeader className="border-b py-3">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={getPartnerAvatar() || undefined} />
                    <AvatarFallback className="bg-[#2E3376] text-white">
                      {getInitials(getPartnerName())}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">
                      {getPartnerName()}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {getPartnerEmail()}
                    </p>
                  </div>
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="flex-1 p-0 overflow-hidden">
                <ScrollArea className="h-full p-4">
                  {messagesLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-12 w-3/4" />
                      ))}
                    </div>
                  ) : messages && messages.length > 0 ? (
                    <div className="space-y-3">
                      {messages.map((msg: Message) => {
                        const isOwn = msg.senderId === user.id;
                        return (
                          <div
                            key={msg.id}
                            className={cn(
                              "flex",
                              isOwn ? "justify-end" : "justify-start"
                            )}
                          >
                            <div
                              className={cn(
                                "max-w-[70%] rounded-lg px-4 py-2",
                                isOwn
                                  ? "bg-[#2E3376] text-white"
                                  : "bg-muted"
                              )}
                            >
                              <p className="text-sm whitespace-pre-wrap break-words">
                                {msg.message}
                              </p>
                              <div className={cn(
                                "flex items-center gap-1 mt-1",
                                isOwn ? "justify-end" : "justify-start"
                              )}>
                                <span className={cn(
                                  "text-xs",
                                  isOwn ? "text-white/70" : "text-muted-foreground"
                                )}>
                                  {formatTime(msg.createdAt)}
                                </span>
                                {isOwn && (
                                  msg.isRead ? (
                                    <CheckCheck className="h-3 w-3 text-white/70" />
                                  ) : (
                                    <Check className="h-3 w-3 text-white/70" />
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>No hay mensajes aún</p>
                        <p className="text-sm">Envía el primer mensaje</p>
                      </div>
                    </div>
                  )}
                </ScrollArea>
              </CardContent>

              {/* Message Input */}
              <div className="border-t p-3">
                <div className="flex gap-2">
                  <Input
                    placeholder="Escribe un mensaje..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={sendMessageMutation.isPending}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || sendMessageMutation.isPending}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <CardContent className="flex-1 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-30" />
                <h3 className="text-lg font-medium mb-1">Selecciona una conversación</h3>
                <p className="text-sm">
                  Elige un miembro del equipo para iniciar o continuar una conversación
                </p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
