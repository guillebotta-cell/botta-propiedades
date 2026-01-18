import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Search,
  Users,
  Shield,
  UserCog,
  Loader2,
  ArrowLeft,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  Calendar,
  Clock,
  Mail,
  Phone,
  MoreHorizontal,
  Crown,
} from "lucide-react";
import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type UserRole = "user" | "agent" | "team_leader" | "admin";

const roleColors: Record<UserRole, string> = {
  user: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
  agent: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  team_leader: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  admin: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
};

const roleLabels: Record<UserRole, string> = {
  user: "Usuario",
  agent: "Agente",
  team_leader: "Team Leader",
  admin: "Administrador",
};

const roleDescriptions: Record<UserRole, string> = {
  user: "Usuario público que puede ver propiedades y guardar favoritos",
  agent: "Agente inmobiliario que puede crear y gestionar propiedades",
  team_leader: "Líder de equipo que supervisa agentes y gestiona asignaciones",
  admin: "Administrador con acceso completo al sistema",
};

interface UserData {
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  role: string;
  whatsappPhone: string | null;
  teamLeaderId: number | null;
  createdAt: Date;
  lastSignedIn: Date;
}

export default function AdminUsers() {
  const { user } = useAuth();
  const utils = trpc.useUtils();

  // State for filters and pagination - ALL HOOKS MUST BE BEFORE ANY CONDITIONAL RETURNS
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const pageSize = 10;

  // State for edit dialog
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    role: "user" as UserRole,
    whatsappPhone: "",
    teamLeaderId: null as number | null,
  });

  // State for create dialog
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    role: "user" as UserRole,
    whatsappPhone: "",
    teamLeaderId: null as number | null,
  });

  // State for delete confirmation
  const [userToDelete, setUserToDelete] = useState<UserData | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Check admin access
  const isAdmin = user?.role === "admin";

  // Fetch users with pagination - always call hooks
  const { data: usersData, isLoading } = trpc.users.list.useQuery(
    {
      role: roleFilter === "all" ? undefined : (roleFilter as UserRole),
      search: search || undefined,
      page,
      pageSize,
      sortBy: sortBy as any,
      sortOrder,
    },
    { enabled: isAdmin }
  );

  // Fetch stats
  const { data: stats } = trpc.users.getStats.useQuery(undefined, { enabled: isAdmin });

  // Fetch team leaders for assignment
  const { data: teamLeaders } = trpc.users.getTeamLeaders.useQuery(undefined, { enabled: isAdmin });

  // Mutations
  const createUserMutation = trpc.users.create.useMutation({
    onSuccess: () => {
      toast.success("Usuario creado correctamente");
      utils.users.list.invalidate();
      utils.users.getStats.invalidate();
      setIsCreateDialogOpen(false);
      setCreateForm({ name: "", email: "", role: "user", whatsappPhone: "", teamLeaderId: null });
    },
    onError: (error) => {
      toast.error(error.message || "Error al crear usuario");
    },
  });

  const updateUserMutation = trpc.users.update.useMutation({
    onSuccess: () => {
      toast.success("Usuario actualizado correctamente");
      utils.users.list.invalidate();
      utils.users.getStats.invalidate();
      setIsEditDialogOpen(false);
      setSelectedUser(null);
    },
    onError: (error) => {
      toast.error(error.message || "Error al actualizar usuario");
    },
  });

  const deleteUserMutation = trpc.users.delete.useMutation({
    onSuccess: () => {
      toast.success("Usuario eliminado correctamente");
      utils.users.list.invalidate();
      utils.users.getStats.invalidate();
      setIsDeleteDialogOpen(false);
      setUserToDelete(null);
    },
    onError: (error) => {
      toast.error(error.message || "Error al eliminar usuario");
    },
  });

  // Email validation helper
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Handlers
  const handleCreateUser = () => {
    if (!createForm.name || !createForm.email) {
      toast.error("Nombre y email son requeridos");
      return;
    }
    if (!isValidEmail(createForm.email)) {
      toast.error("El email ingresado no es válido. Asegúrate de incluir '@' (ejemplo: usuario@gmail.com)");
      return;
    }
    createUserMutation.mutate({
      name: createForm.name,
      email: createForm.email,
      role: createForm.role,
      whatsappPhone: createForm.whatsappPhone || undefined,
    });
  };

  const handleEditUser = (userData: UserData) => {
    setSelectedUser(userData);
    setEditForm({
      name: userData.name || "",
      email: userData.email || "",
      role: userData.role as UserRole,
      whatsappPhone: userData.whatsappPhone || "",
      teamLeaderId: userData.teamLeaderId || null,
    });
    setIsEditDialogOpen(true);
  };

  const handleSaveUser = () => {
    if (!selectedUser) return;

    updateUserMutation.mutate({
      userId: selectedUser.id,
      name: editForm.name || undefined,
      email: editForm.email || undefined,
      role: editForm.role,
      whatsappPhone: editForm.whatsappPhone || undefined,
      teamLeaderId: editForm.role === "agent" ? editForm.teamLeaderId : null,
    });
  };

  const handleDeleteUser = (userData: UserData) => {
    setUserToDelete(userData);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!userToDelete) return;
    deleteUserMutation.mutate({ userId: userToDelete.id });
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("es-UY", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatDateTime = (date: Date | string) => {
    return new Date(date).toLocaleString("es-UY", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
    setPage(1);
  };

  // Check if current user is admin - AFTER all hooks
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle className="text-red-600 dark:text-red-400">Acceso Denegado</CardTitle>
              <CardDescription>
                No tienes permisos para acceder a esta página. Solo los administradores pueden gestionar usuarios.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/">
                <Button className="w-full">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Volver al inicio
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const users = usersData?.users || [];
  const totalPages = usersData?.totalPages || 1;
  const total = usersData?.total || 0;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Header />

      <main className="flex-1 py-6 md:py-8">
        <div className="container px-4">
          {/* Page header */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
            <Link href="/admin">
              <Button variant="ghost" size="icon" className="shrink-0">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-bold text-[#2E3376] dark:text-white">
                Gestión de Usuarios
              </h1>
              <p className="text-muted-foreground mt-1 text-sm md:text-base">
                Administra los roles y permisos de los usuarios registrados
              </p>
            </div>
            <Button
              onClick={() => setIsCreateDialogOpen(true)}
              className="bg-[#2E3376] hover:bg-[#1e2255]"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Crear Usuario
            </Button>
          </div>

          {/* Stats cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 p-4">
                <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
                  Total
                </CardTitle>
                <Users className="h-4 w-4 text-gray-500" />
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-xl md:text-2xl font-bold">
                  {stats?.total ?? <Skeleton className="h-8 w-12" />}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 p-4">
                <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
                  Usuarios
                </CardTitle>
                <Users className="h-4 w-4 text-gray-500" />
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-xl md:text-2xl font-bold">
                  {stats?.users ?? <Skeleton className="h-8 w-12" />}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 p-4">
                <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
                  Agentes
                </CardTitle>
                <UserCog className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-xl md:text-2xl font-bold">
                  {stats?.agents ?? <Skeleton className="h-8 w-12" />}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 p-4">
                <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
                  Team Leaders
                </CardTitle>
                <Crown className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-xl md:text-2xl font-bold">
                  {stats?.teamLeaders ?? <Skeleton className="h-8 w-12" />}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 p-4">
                <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">
                  Admins
                </CardTitle>
                <Shield className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-xl md:text-2xl font-bold">
                  {stats?.admins ?? <Skeleton className="h-8 w-12" />}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* New users this month */}
          {stats?.newThisMonth !== undefined && stats.newThisMonth > 0 && (
            <Card className="mb-6 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
              <CardContent className="p-4 flex items-center gap-3">
                <UserPlus className="h-5 w-5 text-green-600 dark:text-green-400" />
                <span className="text-green-800 dark:text-green-200">
                  <strong>{stats.newThisMonth}</strong> nuevos usuarios este mes
                </span>
              </CardContent>
            </Card>
          )}

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Buscar por nombre o email..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="pl-10"
                  />
                </div>
                <Select
                  value={roleFilter}
                  onValueChange={(v) => {
                    setRoleFilter(v);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filtrar por rol" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los roles</SelectItem>
                    <SelectItem value="user">Usuarios</SelectItem>
                    <SelectItem value="agent">Agentes</SelectItem>
                    <SelectItem value="team_leader">Team Leaders</SelectItem>
                    <SelectItem value="admin">Administradores</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Users table */}
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-[#2E3376]" />
                </div>
              ) : users.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold">No se encontraron usuarios</h3>
                  <p className="text-muted-foreground mt-2">
                    Intenta ajustar los filtros de búsqueda
                  </p>
                </div>
              ) : (
                <>
                  {/* Desktop table */}
                  <div className="hidden md:block overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => handleSort("name")}
                          >
                            Usuario
                            {sortBy === "name" && (
                              <span className="ml-1">{sortOrder === "asc" ? "↑" : "↓"}</span>
                            )}
                          </TableHead>
                          <TableHead
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => handleSort("email")}
                          >
                            Email
                            {sortBy === "email" && (
                              <span className="ml-1">{sortOrder === "asc" ? "↑" : "↓"}</span>
                            )}
                          </TableHead>
                          <TableHead>Rol</TableHead>
                          <TableHead
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => handleSort("createdAt")}
                          >
                            Registro
                            {sortBy === "createdAt" && (
                              <span className="ml-1">{sortOrder === "asc" ? "↑" : "↓"}</span>
                            )}
                          </TableHead>
                          <TableHead
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => handleSort("lastSignedIn")}
                          >
                            Último acceso
                            {sortBy === "lastSignedIn" && (
                              <span className="ml-1">{sortOrder === "asc" ? "↑" : "↓"}</span>
                            )}
                          </TableHead>
                          <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.map((u) => (
                          <TableRow key={u.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-[#2E3376] text-white flex items-center justify-center text-sm font-semibold">
                                  {(u.name || u.email || "?")[0].toUpperCase()}
                                </div>
                                <span>{u.name || "Sin nombre"}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {u.email || "Sin email"}
                            </TableCell>
                            <TableCell>
                              <Badge className={roleColors[u.role as UserRole]}>
                                {roleLabels[u.role as UserRole]}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {formatDate(u.createdAt)}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {formatDate(u.lastSignedIn)}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleEditUser(u as UserData)}
                                  title="Editar usuario"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDeleteUser(u as UserData)}
                                  disabled={u.id === user?.id}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                  title={u.id === user?.id ? "No puedes eliminarte a ti mismo" : "Eliminar usuario"}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile cards */}
                  <div className="md:hidden divide-y dark:divide-gray-700">
                    {users.map((u) => (
                      <div key={u.id} className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-[#2E3376] text-white flex items-center justify-center text-sm font-semibold shrink-0">
                              {(u.name || u.email || "?")[0].toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium truncate">
                                {u.name || "Sin nombre"}
                              </p>
                              <p className="text-sm text-muted-foreground truncate">
                                {u.email || "Sin email"}
                              </p>
                            </div>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="shrink-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEditUser(u as UserData)}>
                                <Pencil className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleDeleteUser(u as UserData)}
                                disabled={u.id === user?.id}
                                className="text-red-600 focus:text-red-600"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Eliminar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Badge className={roleColors[u.role as UserRole]}>
                            {roleLabels[u.role as UserRole]}
                          </Badge>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(u.createdAt)}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(u.lastSignedIn)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t dark:border-gray-700">
                      <p className="text-sm text-muted-foreground">
                        Mostrando {((page - 1) * pageSize) + 1} - {Math.min(page * pageSize, total)} de {total}
                      </p>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setPage(page - 1)}
                          disabled={page === 1}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-sm">
                          {page} / {totalPages}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setPage(page + 1)}
                          disabled={page === totalPages}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Role descriptions */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Descripción de Roles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {(["user", "agent", "team_leader", "admin"] as UserRole[]).map((role) => (
                  <div
                    key={role}
                    className="p-4 rounded-lg border bg-white dark:bg-gray-800"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={roleColors[role]}>
                        {roleLabels[role]}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {roleDescriptions[role]}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Create user dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Crear Usuario</DialogTitle>
            <DialogDescription>
              Ingresa los datos del nuevo usuario
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="create-name">Nombre *</Label>
              <Input
                id="create-name"
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                placeholder="Nombre del usuario"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="create-email">Email *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="create-email"
                  type="email"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  placeholder="usuario@gmail.com"
                  className={`pl-10 ${createForm.email && !isValidEmail(createForm.email) ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                />
              </div>
              {createForm.email && !isValidEmail(createForm.email) && (
                <p className="text-sm text-red-500">El email debe incluir '@' (ejemplo: usuario@gmail.com)</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="create-whatsapp">WhatsApp</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="create-whatsapp"
                  value={createForm.whatsappPhone}
                  onChange={(e) => setCreateForm({ ...createForm, whatsappPhone: e.target.value })}
                  placeholder="+598 99 123 456"
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="create-role">Rol *</Label>
              <Select
                value={createForm.role}
                onValueChange={(v) => setCreateForm({ ...createForm, role: v as UserRole })}
              >
                <SelectTrigger id="create-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">Usuario</SelectItem>
                  <SelectItem value="agent">Agente</SelectItem>
                  <SelectItem value="team_leader">Team Leader</SelectItem>
                  <SelectItem value="admin">Administrador</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {roleDescriptions[createForm.role]}
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleCreateUser}
              disabled={createUserMutation.isPending || !createForm.name || !createForm.email || !isValidEmail(createForm.email)}
              className="bg-[#2E3376] hover:bg-[#1e2255]"
            >
              {createUserMutation.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Crear usuario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit user dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Usuario</DialogTitle>
            <DialogDescription>
              Modifica la información del usuario seleccionado
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nombre</Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="Nombre del usuario"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="edit-email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  placeholder="email@ejemplo.com"
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-whatsapp">WhatsApp</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="edit-whatsapp"
                  value={editForm.whatsappPhone}
                  onChange={(e) => setEditForm({ ...editForm, whatsappPhone: e.target.value })}
                  placeholder="+598 99 123 456"
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-role">Rol</Label>
              <Select
                value={editForm.role}
                onValueChange={(v) => setEditForm({ ...editForm, role: v as UserRole })}
              >
                <SelectTrigger id="edit-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">Usuario</SelectItem>
                  <SelectItem value="agent">Agente</SelectItem>
                  <SelectItem value="team_leader">Team Leader</SelectItem>
                  <SelectItem value="admin">Administrador</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {roleDescriptions[editForm.role]}
              </p>
            </div>

            {/* Team Leader assignment - only show for agents */}
            {editForm.role === "agent" && teamLeaders && teamLeaders.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="edit-team-leader">Team Leader asignado</Label>
                <Select
                  value={editForm.teamLeaderId?.toString() || "none"}
                  onValueChange={(v) => setEditForm({ ...editForm, teamLeaderId: v === "none" ? null : parseInt(v) })}
                >
                  <SelectTrigger id="edit-team-leader">
                    <SelectValue placeholder="Sin asignar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin asignar</SelectItem>
                    {teamLeaders.map((tl) => (
                      <SelectItem key={tl.id} value={tl.id.toString()}>
                        {tl.name || tl.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  El Team Leader podrá ver las estadísticas de este agente
                </p>
              </div>
            )}

            {selectedUser && (
              <div className="pt-4 border-t space-y-2">
                <p className="text-xs text-muted-foreground flex items-center gap-2">
                  <Calendar className="h-3 w-3" />
                  Registrado: {formatDateTime(selectedUser.createdAt)}
                </p>
                <p className="text-xs text-muted-foreground flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  Último acceso: {formatDateTime(selectedUser.lastSignedIn)}
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleSaveUser}
              disabled={updateUserMutation.isPending}
              className="bg-[#2E3376] hover:bg-[#1e2255]"
            >
              {updateUserMutation.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Guardar cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar usuario?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminarán permanentemente todos los datos
              asociados a <strong>{userToDelete?.name || userToDelete?.email}</strong>, incluyendo:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Favoritos guardados</li>
                <li>Historial de búsquedas</li>
                <li>Preferencias de notificaciones</li>
                <li>Búsquedas guardadas</li>
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleteUserMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteUserMutation.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Eliminar usuario
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Footer */}
      <footer className="border-t py-6 mt-auto bg-white dark:bg-gray-900">
        <div className="container">
          <p className="text-sm text-muted-foreground text-center">
            © {new Date().getFullYear()} Botta Propiedades. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
