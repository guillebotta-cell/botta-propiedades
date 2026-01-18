import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { PropertyFormDialog } from "@/components/PropertyFormDialog";
import { BulkExportToML } from "@/components/BulkExportToML";
import { BulkExportToInfoCasas } from "@/components/ExportToInfoCasas";
import { Checkbox } from "@/components/ui/checkbox";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Building2,
  Users,
  Heart,
  Eye,
  MessageCircle,
  Bell,
  Loader2,
  RefreshCw,
  Mail,
  BarChart3,
  Check,
  TrendingUp,
  TrendingDown,
  Trash2,
  RotateCcw,
  AlertTriangle,
  Clock,
  Plus,
  Package,
  UserPlus,
  Share2,
  Copy,
  ExternalLink,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { Link, Redirect, useSearch } from "wouter";

export default function Admin() {
  const { user, isAuthenticated, loading } = useAuth();
  const [location, setLocation] = useLocation();
  const searchString = useSearch();
  
  // Property edit modal state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editPropertyId, setEditPropertyId] = useState<number | undefined>(undefined);
  
  // Bulk export selection state
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<number[]>([]);
  
  // Handle edit parameter from URL
  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const editId = params.get("edit");
    const action = params.get("action");
    
    if (editId) {
      setEditPropertyId(parseInt(editId));
      setEditDialogOpen(true);
    } else if (action === "new") {
      setEditPropertyId(undefined);
      setEditDialogOpen(true);
    }
  }, [searchString]);
  
  // Handle dialog close - remove edit param from URL
  const handleEditDialogClose = (open: boolean) => {
    setEditDialogOpen(open);
    if (!open) {
      setEditPropertyId(undefined);
      // Remove edit param from URL
      setLocation("/admin", { replace: true });
    }
  };

  const { data: stats, isLoading: statsLoading } = trpc.admin.getStats.useQuery(
    undefined,
    { enabled: isAuthenticated && user?.role === "admin" }
  );

  const { data: whatsappStats } = trpc.whatsapp.getStats.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const { data: contactMessages = [], refetch: refetchMessages } =
    trpc.contact.getAll.useQuery({ limit: 20 }, {
      enabled: isAuthenticated && user?.role === "admin",
    });

  // Query for all active properties (for bulk export)
  const { data: allProperties = [] } = trpc.properties.getAll.useQuery(
    undefined,
    { enabled: isAuthenticated && user?.role === "admin" }
  );



  const detectPriceChangesMutation =
    trpc.notifications.detectPriceChanges.useMutation({
      onSuccess: (data) => {
        toast.success(
          `Se detectaron ${data.changesDetected} cambios de precio`
        );
      },
      onError: () => {
        toast.error("Error al detectar cambios de precio");
      },
    });

  const markMessageAsReadMutation = trpc.contact.markAsRead.useMutation({
    onSuccess: () => {
      refetchMessages();
    },
  });

  // Trash/Recycle bin filters state
  const [trashDateFilter, setTrashDateFilter] = useState<"all" | "week" | "month">("all");
  const [trashTypeFilter, setTrashTypeFilter] = useState<string>("all");
  const [trashMinPrice, setTrashMinPrice] = useState<string>("");
  const [trashMaxPrice, setTrashMaxPrice] = useState<string>("");

  // Trash/Recycle bin queries and mutations
  const { data: deletedProperties = [], refetch: refetchDeleted } =
    trpc.properties.getDeleted.useQuery(
      {
        dateFilter: trashDateFilter,
        propertyType: trashTypeFilter === "all" ? undefined : trashTypeFilter,
        minPrice: trashMinPrice ? Number(trashMinPrice) : undefined,
        maxPrice: trashMaxPrice ? Number(trashMaxPrice) : undefined,
      },
      {
        enabled: isAuthenticated && user?.role === "admin",
      }
    );

  const restorePropertyMutation = trpc.properties.restore.useMutation({
    onSuccess: () => {
      toast.success("Propiedad restaurada correctamente");
      refetchDeleted();
    },
    onError: () => {
      toast.error("Error al restaurar la propiedad");
    },
  });

  const permanentDeleteMutation = trpc.properties.permanentDelete.useMutation({
    onSuccess: () => {
      toast.success("Propiedad eliminada permanentemente");
      refetchDeleted();
    },
    onError: () => {
      toast.error("Error al eliminar la propiedad");
    },
  });

  // Query for old deleted properties count
  const { data: oldDeletedCount } = trpc.properties.getOldDeletedCount.useQuery(
    { retentionDays: 30 },
    { enabled: isAuthenticated && user?.role === "admin" }
  );

  // Mutation for cleanup old deleted properties
  const cleanupOldMutation = trpc.properties.cleanupOldDeleted.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetchDeleted();
    },
    onError: () => {
      toast.error("Error al ejecutar la limpieza");
    },
  });

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return <Redirect to="/" />;
  }

  const statCards = [
    {
      title: "Propiedades",
      value: stats?.totalProperties || 0,
      icon: Building2,
      color: "text-blue-500",
    },
    {
      title: "Usuarios",
      value: stats?.totalUsers || 0,
      icon: Users,
      color: "text-green-500",
    },
    {
      title: "Favoritos",
      value: stats?.totalFavorites || 0,
      icon: Heart,
      color: "text-red-500",
    },
    {
      title: "Vistas",
      value: stats?.totalViews || 0,
      icon: Eye,
      color: "text-purple-500",
    },
    {
      title: "Clics WhatsApp",
      value: stats?.totalWhatsAppClicks || 0,
      icon: MessageCircle,
      color: "text-emerald-500",
    },

  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 py-8">
        <div className="container">
          {/* Page header */}
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">Panel de Administración</h1>
              <p className="text-muted-foreground mt-2">
                Gestiona propiedades, usuarios y visualiza estadísticas
              </p>
            </div>
            <Button
              onClick={() => {
                setEditPropertyId(undefined);
                setEditDialogOpen(true);
              }}
              className="bg-primary hover:bg-primary/90"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nueva Propiedad
            </Button>
          </div>

          {/* Stats cards */}
          {statsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
              {statCards.map((stat, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <stat.icon className={`h-8 w-8 ${stat.color}`} />
                      <div>
                        <p className="text-2xl font-bold">{stat.value}</p>
                        <p className="text-xs text-muted-foreground">
                          {stat.title}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Tabs */}
          <Tabs defaultValue="messages" className="space-y-6">
            <TabsList>
              <TabsTrigger value="messages">Mensajes</TabsTrigger>
              <TabsTrigger value="whatsapp">WhatsApp Analytics</TabsTrigger>

              <TabsTrigger value="trash">Papelera</TabsTrigger>
              <TabsTrigger value="invitations">Invitaciones</TabsTrigger>
              <TabsTrigger value="tools">Herramientas</TabsTrigger>
            </TabsList>

            {/* Messages Tab */}
            <TabsContent value="messages">
              <Card>
                <CardHeader>
                  <CardTitle>Mensajes de Contacto</CardTitle>
                  <CardDescription>
                    Mensajes recibidos a través del formulario de contacto
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {contactMessages.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Estado</TableHead>
                          <TableHead>Nombre</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Teléfono</TableHead>
                          <TableHead>Mensaje</TableHead>
                          <TableHead>Fecha</TableHead>
                          <TableHead>Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {contactMessages.map((message) => (
                          <TableRow key={message.id}>
                            <TableCell>
                              {message.isRead ? (
                                <Badge variant="secondary">Leído</Badge>
                              ) : (
                                <Badge>Nuevo</Badge>
                              )}
                            </TableCell>
                            <TableCell className="font-medium">
                              {message.name}
                            </TableCell>
                            <TableCell>{message.email}</TableCell>
                            <TableCell>{message.phone || "-"}</TableCell>
                            <TableCell className="max-w-xs truncate">
                              {message.message}
                            </TableCell>
                            <TableCell>
                              {formatDistanceToNow(new Date(message.createdAt), {
                                addSuffix: true,
                                locale: es,
                              })}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                {!message.isRead && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                      markMessageAsReadMutation.mutate({
                                        messageId: message.id,
                                      })
                                    }
                                  >
                                    <Check className="h-4 w-4" />
                                  </Button>
                                )}
                                <Button variant="ghost" size="sm" asChild>
                                  <a href={`mailto:${message.email}`}>
                                    <Mail className="h-4 w-4" />
                                  </a>
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      No hay mensajes de contacto
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* WhatsApp Analytics Tab */}
            <TabsContent value="whatsapp">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Resumen de Clics</CardTitle>
                    <CardDescription>
                      Total de clics en botones de WhatsApp
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <MessageCircle className="h-12 w-12 mx-auto text-emerald-500 mb-4" />
                      <p className="text-4xl font-bold">
                        {whatsappStats?.total || 0}
                      </p>
                      <p className="text-muted-foreground">Clics totales</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Por Propiedad</CardTitle>
                    <CardDescription>
                      Propiedades con más interacciones
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {whatsappStats?.byProperty &&
                    whatsappStats.byProperty.length > 0 ? (
                      <div className="space-y-3">
                        {whatsappStats.byProperty.slice(0, 5).map((item) => (
                          <div
                            key={item.propertyId}
                            className="flex items-center justify-between"
                          >
                            <Link href={`/properties/${item.propertyId}`}>
                              <Button variant="link" className="p-0 h-auto">
                                Propiedad #{item.propertyId}
                              </Button>
                            </Link>
                            <Badge variant="secondary">{item.count} clics</Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-muted-foreground py-4">
                        Sin datos
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>


            {/* Trash Tab */}
            <TabsContent value="trash">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trash2 className="h-5 w-5" />
                    Papelera de Reciclaje
                  </CardTitle>
                  <CardDescription>
                    Propiedades eliminadas que pueden ser restauradas o eliminadas permanentemente
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Filtros de papelera */}
                  <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Fecha de eliminación</label>
                      <Select value={trashDateFilter} onValueChange={(v) => setTrashDateFilter(v as "all" | "week" | "month")}>
                        <SelectTrigger>
                          <SelectValue placeholder="Todas las fechas" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todas las fechas</SelectItem>
                          <SelectItem value="week">Última semana</SelectItem>
                          <SelectItem value="month">Último mes</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Tipo de propiedad</label>
                      <Select value={trashTypeFilter} onValueChange={setTrashTypeFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="Todos los tipos" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todos los tipos</SelectItem>
                          <SelectItem value="casa">Casa</SelectItem>
                          <SelectItem value="apartamento">Apartamento</SelectItem>
                          <SelectItem value="terreno">Terreno</SelectItem>
                          <SelectItem value="comercial">Comercial</SelectItem>
                          <SelectItem value="oficina">Oficina</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Precio mínimo</label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={trashMinPrice}
                        onChange={(e) => setTrashMinPrice(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Precio máximo</label>
                      <Input
                        type="number"
                        placeholder="Sin límite"
                        value={trashMaxPrice}
                        onChange={(e) => setTrashMaxPrice(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  {/* Botón limpiar filtros */}
                  {(trashDateFilter !== "all" || trashTypeFilter !== "all" || trashMinPrice || trashMaxPrice) && (
                    <div className="mb-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setTrashDateFilter("all");
                          setTrashTypeFilter("");
                          setTrashMinPrice("");
                          setTrashMaxPrice("");
                        }}
                      >
                        Limpiar filtros
                      </Button>
                    </div>
                  )}

                  {/* Sección de limpieza automática */}
                  <div className="mb-6 p-4 border rounded-lg bg-amber-50 dark:bg-amber-950/20">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          Limpieza Automática
                        </h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          Las propiedades se eliminan permanentemente después de 30 días en la papelera.
                          La limpieza se ejecuta automáticamente todos los días a las 3:00 AM.
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          cleanupOldMutation.mutate({ retentionDays: 30 });
                        }}
                        disabled={cleanupOldMutation.isPending}
                      >
                        {cleanupOldMutation.isPending ? (
                          <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Limpiando...</>
                        ) : (
                          "Ejecutar limpieza ahora"
                        )}
                      </Button>
                    </div>
                    {oldDeletedCount !== undefined && oldDeletedCount.count > 0 && (
                      <p className="text-sm text-amber-600 dark:text-amber-400 mt-2">
                        Hay {oldDeletedCount.count} propiedad(es) que serán eliminadas en la próxima limpieza.
                      </p>
                    )}
                  </div>

                  {deletedProperties.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead>Título</TableHead>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Precio</TableHead>
                          <TableHead>Eliminado</TableHead>
                          <TableHead>Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {deletedProperties.map((property) => (
                          <TableRow key={property.id}>
                            <TableCell className="font-mono">#{property.id}</TableCell>
                            <TableCell className="font-medium max-w-xs truncate">
                              {property.title}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{property.propertyType}</Badge>
                            </TableCell>
                            <TableCell>
                              ${property.price.toLocaleString()} {property.currency}
                            </TableCell>
                            <TableCell>
                              {property.deletedAt && formatDistanceToNow(new Date(property.deletedAt), {
                                addSuffix: true,
                                locale: es,
                              })}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => restorePropertyMutation.mutate({ id: property.id })}
                                  disabled={restorePropertyMutation.isPending}
                                >
                                  <RotateCcw className="h-4 w-4 mr-1" />
                                  Restaurar
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="destructive" size="sm">
                                      <Trash2 className="h-4 w-4 mr-1" />
                                      Eliminar
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle className="flex items-center gap-2">
                                        <AlertTriangle className="h-5 w-5 text-destructive" />
                                        ¿Eliminar permanentemente?
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Esta acción no se puede deshacer. La propiedad
                                        <span className="font-semibold"> "{property.title}"</span> será
                                        eliminada permanentemente del sistema.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => permanentDeleteMutation.mutate({ id: property.id })}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      >
                                        Eliminar permanentemente
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center py-12">
                      <Trash2 className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                      <p className="text-muted-foreground">La papelera está vacía</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Las propiedades eliminadas aparecerán aquí
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Invitations Tab */}
            <TabsContent value="invitations">
              <InvitationsPanel />
            </TabsContent>

            {/* Tools Tab */}
            <TabsContent value="tools">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Detección de Cambios de Precio</CardTitle>
                    <CardDescription>
                      Ejecuta el detector de cambios de precio y notifica a los
                      usuarios
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={() => detectPriceChangesMutation.mutate()}
                      disabled={detectPriceChangesMutation.isPending}
                      className="w-full"
                    >
                      {detectPriceChangesMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Detectando...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Detectar cambios de precio
                        </>
                      )}
                    </Button>
                    {detectPriceChangesMutation.data && (
                      <div className="mt-4 p-4 bg-muted rounded-lg">
                        <p className="font-medium">
                          Cambios detectados:{" "}
                          {detectPriceChangesMutation.data.changesDetected}
                        </p>
                        {detectPriceChangesMutation.data.changes &&
                          detectPriceChangesMutation.data.changes.length > 0 && (
                            <div className="mt-2 space-y-2">
                              {detectPriceChangesMutation.data.changes
                                .slice(0, 5)
                                .map((change, i) => (
                                  <div
                                    key={i}
                                    className="flex items-center gap-2 text-sm"
                                  >
                                    {change.changePercentage < 0 ? (
                                      <TrendingDown className="h-4 w-4 text-green-500" />
                                    ) : (
                                      <TrendingUp className="h-4 w-4 text-red-500" />
                                    )}
                                    <span>
                                      Propiedad #{change.propertyId}:{" "}
                                      {change.changePercentage.toFixed(1)}%
                                    </span>
                                  </div>
                                ))}
                            </div>
                          )}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Gestión de Propiedades</CardTitle>
                    <CardDescription>
                      Accede a la gestión completa de propiedades
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Utiliza el panel de base de datos en la interfaz de
                      administración para agregar, editar o eliminar propiedades.
                    </p>
                    <Button variant="outline" className="w-full" asChild>
                      <Link href="/properties">
                        <Building2 className="h-4 w-4 mr-2" />
                        Ver todas las propiedades
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                <Card className="md:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5 text-yellow-500" />
                      Exportación Masiva a Mercado Libre
                    </CardTitle>
                    <CardDescription>
                      Selecciona propiedades para exportar a Mercado Libre Uruguay
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="select-all"
                          checked={selectedPropertyIds.length === allProperties.length && allProperties.length > 0}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedPropertyIds(allProperties.map(p => p.id));
                            } else {
                              setSelectedPropertyIds([]);
                            }
                          }}
                        />
                        <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
                          Seleccionar todas ({allProperties.length})
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <BulkExportToML
                          properties={allProperties.filter(p => selectedPropertyIds.includes(p.id))}
                          onClearSelection={() => setSelectedPropertyIds([])}
                        />
                        <BulkExportToInfoCasas
                          properties={allProperties.filter(p => selectedPropertyIds.includes(p.id)).map(p => ({
                            id: p.id,
                            title: p.title,
                            description: p.description,
                            price: p.price,
                            currency: p.currency,
                            operationType: p.status,
                            propertyType: p.propertyType,
                            bedrooms: p.bedrooms || 0,
                            bathrooms: p.bathrooms || 0,
                            area: p.area || 0,
                            address: p.address,
                            city: p.city,
                            neighborhood: p.neighborhood || undefined,
                            images: p.images || [],
                          }))}
                          onClearSelection={() => setSelectedPropertyIds([])}
                        />
                      </div>
                    </div>
                    
                    <div className="border rounded-lg max-h-[400px] overflow-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-12"></TableHead>
                            <TableHead>Propiedad</TableHead>
                            <TableHead>Tipo</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead className="text-right">Precio</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {allProperties.map((property) => (
                            <TableRow key={property.id}>
                              <TableCell>
                                <Checkbox
                                  checked={selectedPropertyIds.includes(property.id)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setSelectedPropertyIds([...selectedPropertyIds, property.id]);
                                    } else {
                                      setSelectedPropertyIds(selectedPropertyIds.filter(id => id !== property.id));
                                    }
                                  }}
                                />
                              </TableCell>
                              <TableCell>
                                <div className="font-medium truncate max-w-[200px]">{property.title}</div>
                                <div className="text-xs text-muted-foreground">{property.neighborhood}, {property.city}</div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="capitalize">
                                  {property.propertyType.replace("_", " ")}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge 
                                  variant={property.status === "venta" ? "default" : "secondary"}
                                  className="capitalize"
                                >
                                  {property.status.replace("_", " ")}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                {property.currency} {property.price.toLocaleString()}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                    
                    {selectedPropertyIds.length > 0 && (
                      <div className="flex items-center justify-between bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <span className="text-sm text-yellow-800">
                          {selectedPropertyIds.length} propiedad(es) seleccionada(s)
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedPropertyIds([])}
                          className="text-yellow-700 hover:text-yellow-900"
                        >
                          Limpiar selección
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-6 mt-auto">
        <div className="container">
          <p className="text-sm text-muted-foreground text-center">
            © {new Date().getFullYear()} Botta Propiedades. Panel de
            Administración.
          </p>
        </div>
      </footer>
      
      {/* Property Edit Dialog */}
      <PropertyFormDialog
        open={editDialogOpen}
        onOpenChange={handleEditDialogClose}
        propertyId={editPropertyId}
      />
    </div>
  );
}

// Invitations Panel Component
function InvitationsPanel() {
  const [isCreating, setIsCreating] = useState(false);
  const [newInvitationCode, setNewInvitationCode] = useState<string | null>(null);
  const [customMessage, setCustomMessage] = useState(
    "Regístrate en Botta Propiedades para mantener las propiedades Favoritas, el Historial de búsquedas, las Preferencias de notificaciones, las Búsquedas GUARDADAS y especialmente: Recibir alertas de bajadas de precio de tus Propiedades marcadas como Favoritas."
  );
  const [maxUses, setMaxUses] = useState<number | null>(null);
  const [useLimit, setUseLimit] = useState(false);
  
  const { data: invitations = [], refetch: refetchInvitations } = trpc.invitations.getMyInvitations.useQuery();
  const { data: leads = [], refetch: refetchLeads } = trpc.leads.getMyLeads.useQuery();
  
  const createInvitationMutation = trpc.invitations.create.useMutation({
    onSuccess: (data) => {
      setNewInvitationCode(data.code);
      setIsCreating(false);
      refetchInvitations();
      toast.success("Invitación creada", {
        description: "El código de invitación ha sido generado.",
      });
    },
    onError: (error) => {
      toast.error("Error", { description: error.message });
      setIsCreating(false);
    },
  });
  
  const deactivateMutation = trpc.invitations.deactivate.useMutation({
    onSuccess: () => {
      refetchInvitations();
      toast.success("Invitación desactivada");
    },
  });
  
  const updateLeadStatusMutation = trpc.leads.updateStatus.useMutation({
    onSuccess: () => {
      refetchLeads();
      toast.success("Estado actualizado");
    },
  });
  
  const handleCreateInvitation = () => {
    setIsCreating(true);
    createInvitationMutation.mutate({
      maxUses: useLimit && maxUses ? maxUses : undefined,
    });
  };
  
  const getInvitationUrl = (code: string) => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/register/${code}`;
  };
  
  const getWhatsAppLink = (code: string) => {
    const url = getInvitationUrl(code);
    const message = `${customMessage} ${url}`;
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  };
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copiado al portapapeles");
  };
  
  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      new: { label: "Nuevo", variant: "default" },
      contacted: { label: "Contactado", variant: "secondary" },
      interested: { label: "Interesado", variant: "default" },
      not_interested: { label: "No interesado", variant: "destructive" },
      converted: { label: "Convertido", variant: "outline" },
    };
    const config = statusConfig[status] || { label: status, variant: "outline" as const };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Create Invitation Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-blue-500" />
            Invitar Personas
          </CardTitle>
          <CardDescription>
            Genera un link de invitación para compartir por WhatsApp
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Campo para personalizar el mensaje */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Mensaje de invitación</label>
            <textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full min-h-[80px] p-3 text-sm border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#2E3376] focus:border-transparent"
              placeholder="Escribe tu mensaje personalizado..."
            />
            <p className="text-xs text-muted-foreground">
              El link de registro se agregará automáticamente al final del mensaje.
            </p>
          </div>

          {/* Opción de límite de usos */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="useLimit"
                checked={useLimit}
                onChange={(e) => setUseLimit(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-[#2E3376] focus:ring-[#2E3376]"
              />
              <label htmlFor="useLimit" className="text-sm font-medium">
                Limitar número de usos
              </label>
            </div>
            {useLimit && (
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={1}
                  value={maxUses || ''}
                  onChange={(e) => setMaxUses(parseInt(e.target.value) || null)}
                  placeholder="Ej: 10"
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground">personas máximo</span>
              </div>
            )}
          </div>

          <Button
            onClick={handleCreateInvitation}
            disabled={isCreating || (useLimit && !maxUses)}
            className="w-full bg-[#2E3376] hover:bg-[#2E3376]/90"
          >
            {isCreating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generando...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 mr-2" />
                Generar Nueva Invitación
              </>
            )}
          </Button>
          
          {newInvitationCode && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg space-y-3">
              <p className="text-sm font-medium text-green-800">
                ¡Invitación creada exitosamente!
              </p>
              <div className="flex gap-2">
                <Input
                  value={getInvitationUrl(newInvitationCode)}
                  readOnly
                  className="text-xs"
                />
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => copyToClipboard(getInvitationUrl(newInvitationCode))}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={() => window.open(getWhatsAppLink(newInvitationCode), '_blank')}
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Compartir por WhatsApp
                </Button>
              </div>
            </div>
          )}
          
          {/* Active Invitations */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Invitaciones Activas</h4>
            {invitations.filter(i => i.isActive).length === 0 ? (
              <p className="text-sm text-muted-foreground">No tienes invitaciones activas</p>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-auto">
                {invitations.filter(i => i.isActive).map((invitation) => (
                  <div
                    key={invitation.id}
                    className="p-3 border rounded-lg flex items-center justify-between gap-2"
                  >
                    <div className="flex-1 min-w-0">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {invitation.code}
                      </code>
                      <p className="text-xs text-muted-foreground mt-1">
                        Usos: {invitation.usedCount}{invitation.maxUses ? `/${invitation.maxUses}` : ''}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => window.open(getWhatsAppLink(invitation.code), '_blank')}
                        title="Compartir por WhatsApp"
                      >
                        <Share2 className="h-4 w-4 text-green-600" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => copyToClipboard(getInvitationUrl(invitation.code))}
                        title="Copiar link"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deactivateMutation.mutate({ id: invitation.id })}
                        title="Desactivar"
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      {/* Estadísticas de Invitaciones */}
      <Card className="lg:col-span-2 order-first">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-orange-500" />
            Estadísticas de Invitaciones
          </CardTitle>
          <CardDescription>
            Resumen de rendimiento de tus invitaciones
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="p-4 bg-blue-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-blue-600">{invitations.length}</p>
              <p className="text-sm text-blue-700">Invitaciones Totales</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-green-600">{invitations.filter(i => i.isActive).length}</p>
              <p className="text-sm text-green-700">Activas</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-purple-600">{leads.length}</p>
              <p className="text-sm text-purple-700">Leads Registrados</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-orange-600">
                {invitations.reduce((sum, i) => sum + i.usedCount, 0) > 0 
                  ? Math.round((leads.length / invitations.reduce((sum, i) => sum + i.usedCount, 0)) * 100) 
                  : 0}%
              </p>
              <p className="text-sm text-orange-700">Tasa de Conversión</p>
            </div>
          </div>
          
          {/* Tabla de rendimiento por invitación */}
          {invitations.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Rendimiento por Invitación</h4>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Código</TableHead>
                      <TableHead className="text-center">Usos</TableHead>
                      <TableHead className="text-center">Límite</TableHead>
                      <TableHead className="text-center">Estado</TableHead>
                      <TableHead className="text-right">Creada</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invitations.slice(0, 10).map((invitation) => (
                      <TableRow key={invitation.id}>
                        <TableCell>
                          <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {invitation.code}
                          </code>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="font-medium">{invitation.usedCount}</span>
                        </TableCell>
                        <TableCell className="text-center">
                          {invitation.maxUses ? (
                            <span className={invitation.usedCount >= invitation.maxUses ? 'text-red-500' : ''}>
                              {invitation.maxUses}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">Sin límite</span>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          {invitation.isActive ? (
                            <Badge variant="default" className="bg-green-500">Activa</Badge>
                          ) : (
                            <Badge variant="secondary">Inactiva</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(invitation.createdAt), { addSuffix: true, locale: es })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Leads List Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-purple-500" />
            Leads Registrados
          </CardTitle>
          <CardDescription>
            Personas que se registraron a través de tus invitaciones
          </CardDescription>
        </CardHeader>
        <CardContent>
          {leads.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>Aún no tienes leads registrados</p>
              <p className="text-sm">Comparte tu link de invitación para comenzar</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-auto">
              {leads.map((lead) => (
                <div
                  key={lead.id}
                  className="p-3 border rounded-lg space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">
                        {lead.firstName} {lead.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">{lead.email}</p>
                      <p className="text-sm text-muted-foreground">{lead.phone}</p>
                    </div>
                    {getStatusBadge(lead.status)}
                  </div>
                  <div className="flex gap-2">
                    <Select
                      value={lead.status}
                      onValueChange={(value) => 
                        updateLeadStatusMutation.mutate({ 
                          id: lead.id, 
                          status: value as "new" | "contacted" | "interested" | "not_interested" | "converted" 
                        })
                      }
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">Nuevo</SelectItem>
                        <SelectItem value="contacted">Contactado</SelectItem>
                        <SelectItem value="interested">Interesado</SelectItem>
                        <SelectItem value="not_interested">No interesado</SelectItem>
                        <SelectItem value="converted">Convertido</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(`https://wa.me/${lead.phone.replace(/\D/g, '')}`, '_blank')}
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      WhatsApp
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Registrado: {formatDistanceToNow(new Date(lead.createdAt), { addSuffix: true, locale: es })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
