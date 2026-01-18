import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Users,
  Building2,
  Eye,
  Heart,
  MessageCircle,
  ArrowLeft,
  TrendingUp,
  Home,
  Clock,
  BarChart3,
  Target,
  FileSpreadsheet,
  FileText,
  Download,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";

export default function TeamStats() {
  const [, setLocation] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: teamStats, isLoading: statsLoading } = trpc.team.getStats.useQuery(undefined, {
    enabled: !!user && (user.role === "team_leader" || user.role === "admin"),
  });

  const { data: teamMembers, isLoading: membersLoading } = trpc.team.getMembers.useQuery(undefined, {
    enabled: !!user && (user.role === "team_leader" || user.role === "admin"),
  });

  const { data: teamProperties, isLoading: propertiesLoading } = trpc.team.getProperties.useQuery(
    {
      status: statusFilter === "all" ? undefined : statusFilter,
      page: currentPage,
      pageSize: 10,
    },
    {
      enabled: !!user && (user.role === "team_leader" || user.role === "admin"),
    }
  );

  // Export functions
  const handleExportExcel = () => {
    if (!teamMembers || !teamStats) {
      toast.error("No hay datos para exportar");
      return;
    }

    // Create CSV content (Excel compatible)
    const headers = ["Agente", "Email", "Propiedades", "Visitas", "Favoritos", "Contactos WhatsApp", "Fecha Registro"];
    const rows = teamMembers.map((member: any) => [
      member.name || "Sin nombre",
      member.email || "",
      member.propertyCount || 0,
      member.totalViews || 0,
      member.totalFavorites || 0,
      member.totalWhatsAppClicks || 0,
      member.createdAt ? new Date(member.createdAt).toLocaleDateString("es-UY") : "",
    ]);

    // Add summary row
    rows.push([]);
    rows.push(["RESUMEN DEL EQUIPO"]);
    rows.push(["Total Miembros", teamStats.totalMembers || 0]);
    rows.push(["Total Propiedades", teamStats.totalProperties || 0]);
    rows.push(["Total Visitas", teamStats.totalViews || 0]);
    rows.push(["Total Favoritos", teamStats.totalFavorites || 0]);
    rows.push(["Total Contactos WhatsApp", teamStats.totalWhatsappClicks || 0]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    // Add BOM for Excel UTF-8 compatibility
    const BOM = "\uFEFF";
    const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `reporte-equipo-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Reporte Excel exportado correctamente");
  };

  const handleExportPDF = () => {
    if (!teamMembers || !teamStats) {
      toast.error("No hay datos para exportar");
      return;
    }

    // Create printable HTML content
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Reporte de Equipo - Botta Propiedades</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #2E3376; border-bottom: 2px solid #F5C518; padding-bottom: 10px; }
          h2 { color: #2E3376; margin-top: 30px; }
          .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin: 20px 0; }
          .stat-card { background: #f5f5f5; padding: 15px; border-radius: 8px; text-align: center; }
          .stat-value { font-size: 24px; font-weight: bold; color: #2E3376; }
          .stat-label { font-size: 12px; color: #666; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background: #2E3376; color: white; }
          tr:nth-child(even) { background: #f9f9f9; }
          .footer { margin-top: 30px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <h1>Reporte de Equipo - Botta Propiedades</h1>
        <p>Generado el ${new Date().toLocaleDateString("es-UY", { day: "2-digit", month: "long", year: "numeric" })}</p>
        
        <h2>Resumen General</h2>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-value">${teamStats.totalMembers || 0}</div>
            <div class="stat-label">Miembros del Equipo</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${teamStats.totalProperties || 0}</div>
            <div class="stat-label">Propiedades Publicadas</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${teamStats.totalViews || 0}</div>
            <div class="stat-label">Visitas Totales</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${teamStats.totalFavorites || 0}</div>
            <div class="stat-label">Favoritos</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${teamStats.totalWhatsappClicks || 0}</div>
            <div class="stat-label">Contactos WhatsApp</div>
          </div>
        </div>

        <h2>Rendimiento por Agente</h2>
        <table>
          <thead>
            <tr>
              <th>Agente</th>
              <th>Email</th>
              <th>Propiedades</th>
              <th>Visitas</th>
              <th>Favoritos</th>
              <th>WhatsApp</th>
            </tr>
          </thead>
          <tbody>
            ${teamMembers.map((member: any) => `
              <tr>
                <td>${member.name || "Sin nombre"}</td>
                <td>${member.email || ""}</td>
                <td>${member.propertyCount || 0}</td>
                <td>${member.totalViews || 0}</td>
                <td>${member.totalFavorites || 0}</td>
                <td>${member.totalWhatsAppClicks || 0}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>

        <div class="footer">
          <p>Botta Propiedades - Sistema de Gestión Inmobiliaria</p>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
      toast.success("Reporte PDF generado - Use 'Guardar como PDF' en el diálogo de impresión");
    } else {
      toast.error("No se pudo abrir la ventana de impresión");
    }
  };

  // Loading state
  if (authLoading) {
    return (
      <div className="container py-8">
        <Skeleton className="h-8 w-64 mb-8" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 mb-8">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  // Access control
  if (!user || (user.role !== "team_leader" && user.role !== "admin")) {
    return (
      <div className="container py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-destructive">Acceso Denegado</CardTitle>
            <CardDescription>
              Solo los Team Leaders y Administradores pueden acceder a esta página.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/")} variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver al inicio
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const formatDate = (date: Date | string | null) => {
    if (!date) return "Nunca";
    return new Date(date).toLocaleDateString("es-UY", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatNumber = (num: number | null | undefined) => {
    if (num === null || num === undefined) return "0";
    return num.toLocaleString("es-UY");
  };

  const statusLabels: Record<string, string> = {
    venta: "En Venta",
    alquiler: "En Alquiler",
    alquiler_temporal: "Alquiler Temporal",
    proyecto: "Proyecto",
    vendido: "Vendido",
    alquilado: "Alquilado",
  };

  const statusColors: Record<string, string> = {
    venta: "bg-green-100 text-green-800",
    alquiler: "bg-blue-100 text-blue-800",
    alquiler_temporal: "bg-purple-100 text-purple-800",
    proyecto: "bg-orange-100 text-orange-800",
    vendido: "bg-gray-100 text-gray-800",
    alquilado: "bg-gray-100 text-gray-800",
  };

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Estadísticas de Mi Equipo</h1>
            <p className="text-muted-foreground">
              Monitorea el rendimiento de los agentes asignados a tu equipo
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setLocation("/team-goals")}>
            <Target className="h-4 w-4 mr-2" />
            Objetivos
          </Button>
          <Button variant="outline" onClick={() => setLocation("/team-chat")}>
            <MessageSquare className="h-4 w-4 mr-2" />
            Chat
          </Button>
          <Button variant="outline" onClick={handleExportExcel}>
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Excel
          </Button>
          <Button variant="outline" onClick={handleExportPDF}>
            <FileText className="h-4 w-4 mr-2" />
            PDF
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Miembros</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Skeleton className="h-8 w-16" /> : formatNumber(teamStats?.totalMembers)}
            </div>
            <p className="text-xs text-muted-foreground">Agentes en el equipo</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Propiedades</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Skeleton className="h-8 w-16" /> : formatNumber(teamStats?.totalProperties)}
            </div>
            <p className="text-xs text-muted-foreground">Total publicadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Visitas</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Skeleton className="h-8 w-16" /> : formatNumber(teamStats?.totalViews)}
            </div>
            <p className="text-xs text-muted-foreground">Vistas totales</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Favoritos</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Skeleton className="h-8 w-16" /> : formatNumber(teamStats?.totalFavorites)}
            </div>
            <p className="text-xs text-muted-foreground">Guardados por usuarios</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Contactos</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Skeleton className="h-8 w-16" /> : formatNumber(teamStats?.totalWhatsappClicks)}
            </div>
            <p className="text-xs text-muted-foreground">Clics en WhatsApp</p>
          </CardContent>
        </Card>
      </div>

      {/* Properties by Status */}
      {teamStats?.propertiesByStatus && Object.keys(teamStats.propertiesByStatus).length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Propiedades por Estado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              {Object.entries(teamStats.propertiesByStatus).map(([status, count]) => (
                <div key={status} className="flex items-center gap-2">
                  <Badge className={statusColors[status] || "bg-gray-100 text-gray-800"}>
                    {statusLabels[status] || status}
                  </Badge>
                  <span className="font-semibold">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Team Members Performance */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Rendimiento por Agente
          </CardTitle>
          <CardDescription>
            Estadísticas individuales de cada miembro del equipo
          </CardDescription>
        </CardHeader>
        <CardContent>
          {membersLoading || statsLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : teamStats?.memberStats && teamStats.memberStats.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Agente</TableHead>
                  <TableHead className="text-center">Propiedades</TableHead>
                  <TableHead className="text-center">Visitas</TableHead>
                  <TableHead className="text-center">Favoritos</TableHead>
                  <TableHead className="text-center">WhatsApp</TableHead>
                  <TableHead className="text-right">Último acceso</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teamStats.memberStats.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{member.name || "Sin nombre"}</p>
                        <p className="text-sm text-muted-foreground">{member.email}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline">{member.properties}</Badge>
                    </TableCell>
                    <TableCell className="text-center">{formatNumber(member.views)}</TableCell>
                    <TableCell className="text-center">{formatNumber(member.favorites)}</TableCell>
                    <TableCell className="text-center">{formatNumber(member.whatsappClicks)}</TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">
                      {formatDate(member.lastSignedIn)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No hay agentes asignados a tu equipo</p>
              <p className="text-sm">Contacta al administrador para asignar agentes</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Team Properties */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Home className="h-5 w-5" />
                Propiedades del Equipo
              </CardTitle>
              <CardDescription>
                Listado de propiedades publicadas por los agentes del equipo
              </CardDescription>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filtrar por estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="venta">En Venta</SelectItem>
                <SelectItem value="alquiler">En Alquiler</SelectItem>
                <SelectItem value="alquiler_temporal">Alquiler Temporal</SelectItem>
                <SelectItem value="proyecto">Proyecto</SelectItem>
                <SelectItem value="vendido">Vendido</SelectItem>
                <SelectItem value="alquilado">Alquilado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {propertiesLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : teamProperties?.properties && teamProperties.properties.length > 0 ? (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Propiedad</TableHead>
                    <TableHead>Agente</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Precio</TableHead>
                    <TableHead className="text-center">Visitas</TableHead>
                    <TableHead className="text-right">Fecha</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teamProperties.properties.map((property) => (
                    <TableRow
                      key={property.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => setLocation(`/propiedades/${property.id}`)}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {property.images && property.images[0] ? (
                            <img
                              src={property.images[0]}
                              alt={property.title}
                              className="h-12 w-16 object-cover rounded"
                            />
                          ) : (
                            <div className="h-12 w-16 bg-muted rounded flex items-center justify-center">
                              <Home className="h-6 w-6 text-muted-foreground" />
                            </div>
                          )}
                          <div>
                            <p className="font-medium line-clamp-1">{property.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {property.city}
                              {property.neighborhood && `, ${property.neighborhood}`}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{property.agentName}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[property.status] || "bg-gray-100 text-gray-800"}>
                          {statusLabels[property.status] || property.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {property.currency} {formatNumber(property.price)}
                      </TableCell>
                      <TableCell className="text-center">{formatNumber(property.views)}</TableCell>
                      <TableCell className="text-right text-sm text-muted-foreground">
                        {formatDate(property.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {teamProperties.total > 10 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Mostrando {(currentPage - 1) * 10 + 1} -{" "}
                    {Math.min(currentPage * 10, teamProperties.total)} de {teamProperties.total}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => p + 1)}
                      disabled={currentPage * 10 >= teamProperties.total}
                    >
                      Siguiente
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No hay propiedades publicadas por el equipo</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
