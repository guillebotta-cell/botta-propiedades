import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Target,
  TrendingUp,
  Home,
  Phone,
  DollarSign,
  Plus,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  Calendar,
  Award,
  ArrowLeft,
} from "lucide-react";

const GOAL_TYPES = {
  sales: { label: "Ventas", icon: DollarSign, color: "text-green-600", bgColor: "bg-green-100" },
  rentals: { label: "Alquileres", icon: Home, color: "text-blue-600", bgColor: "bg-blue-100" },
  contacts: { label: "Contactos", icon: Phone, color: "text-purple-600", bgColor: "bg-purple-100" },
  properties: { label: "Propiedades", icon: Target, color: "text-orange-600", bgColor: "bg-orange-100" },
};

const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

export default function TeamGoals() {
  const [, navigate] = useLocation();
  const { user, loading } = useAuth();

  const utils = trpc.useUtils();

  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any>(null);
  
  const [newGoal, setNewGoal] = useState({
    goalType: "sales" as "sales" | "rentals" | "contacts" | "properties",
    targetValue: 1,
    notes: "",
  });

  // Queries
  const { data: goals, isLoading: goalsLoading } = trpc.team.getGoals.useQuery({
    month: selectedMonth,
    year: selectedYear,
  });

  const { data: progress, isLoading: progressLoading } = trpc.team.getGoalProgress.useQuery({
    month: selectedMonth,
    year: selectedYear,
  });

  // Mutations
  const createGoalMutation = trpc.team.createGoal.useMutation({
    onSuccess: () => {
      toast.success("Objetivo creado", { description: "El objetivo se ha creado correctamente" });
      setIsCreateDialogOpen(false);
      setNewGoal({ goalType: "sales", targetValue: 1, notes: "" });
      utils.team.getGoals.invalidate();
    },
    onError: (error) => {
      toast.error("Error", { description: error.message });
    },
  });

  const updateGoalMutation = trpc.team.updateGoal.useMutation({
    onSuccess: () => {
      toast.success("Objetivo actualizado", { description: "El objetivo se ha actualizado correctamente" });
      setIsEditDialogOpen(false);
      setEditingGoal(null);
      utils.team.getGoals.invalidate();
    },
    onError: (error) => {
      toast.error("Error", { description: error.message });
    },
  });

  const deleteGoalMutation = trpc.team.deleteGoal.useMutation({
    onSuccess: () => {
      toast.success("Objetivo eliminado", { description: "El objetivo se ha eliminado correctamente" });
      utils.team.getGoals.invalidate();
    },
    onError: (error) => {
      toast.error("Error", { description: error.message });
    },
  });

  // Calculate overall progress
  const overallProgress = useMemo(() => {
    if (!goals || goals.length === 0 || !progress) return 0;
    
    let totalTarget = 0;
    let totalCurrent = 0;
    
    goals.forEach((goal: any) => {
      const current = progress[goal.goalType as keyof typeof progress] || 0;
      totalTarget += goal.targetValue;
      totalCurrent += Math.min(current, goal.targetValue);
    });
    
    return totalTarget > 0 ? Math.round((totalCurrent / totalTarget) * 100) : 0;
  }, [goals, progress]);

  // Navigation handlers
  const goToPreviousMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  // Check access
  if (loading) {
    return (
      <div className="container py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  const userRole = user?.role as string;
  if (!user || (userRole !== "team_leader" && userRole !== "admin")) {
    return (
      <div className="container py-8">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6 text-center">
            <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Acceso Denegado</h2>
            <p className="text-muted-foreground mb-4">
              Solo los Team Leaders y Administradores pueden acceder a esta página.
            </p>
            <Button onClick={() => navigate("/")}>Volver al Inicio</Button>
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
        <div>
          <h1 className="text-3xl font-bold text-[#2E3376]">Objetivos del Equipo</h1>
          <p className="text-muted-foreground">Gestiona las metas mensuales de tu equipo</p>
        </div>
      </div>

      {/* Month Navigation */}
      <Card className="mb-6">
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <Button variant="outline" size="icon" onClick={goToPreviousMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <span className="text-xl font-semibold">
                {MONTHS[selectedMonth - 1]} {selectedYear}
              </span>
            </div>
            <Button variant="outline" size="icon" onClick={goToNextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Overall Progress */}
      <Card className="mb-6 bg-gradient-to-r from-[#2E3376] to-[#4a4f9e] text-white">
        <CardContent className="py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Award className="h-8 w-8" />
              <div>
                <h3 className="text-lg font-semibold">Progreso General</h3>
                <p className="text-sm opacity-80">
                  {goals?.length || 0} objetivos establecidos
                </p>
              </div>
            </div>
            <div className="text-4xl font-bold">{overallProgress}%</div>
          </div>
          <Progress value={overallProgress} className="h-3 bg-white/20" />
        </CardContent>
      </Card>

      {/* Goals Grid */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Objetivos del Mes</h2>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Objetivo
        </Button>
      </div>

      {goalsLoading || progressLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="py-6">
                <div className="h-20 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : goals && goals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((goal: any) => {
            const goalConfig = GOAL_TYPES[goal.goalType as keyof typeof GOAL_TYPES];
            const currentValue = progress?.[goal.goalType as keyof typeof progress] || 0;
            const percentage = Math.min(Math.round((currentValue / goal.targetValue) * 100), 100);
            const Icon = goalConfig.icon;

            return (
              <Card key={goal.id} className="relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-1 h-full ${goalConfig.bgColor.replace('bg-', 'bg-')}`} 
                     style={{ backgroundColor: goalConfig.color.replace('text-', '').replace('-600', '') }} />
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${goalConfig.bgColor}`}>
                        <Icon className={`h-5 w-5 ${goalConfig.color}`} />
                      </div>
                      <CardTitle className="text-lg">{goalConfig.label}</CardTitle>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => {
                          setEditingGoal(goal);
                          setIsEditDialogOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => deleteGoalMutation.mutate({ goalId: goal.id })}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between mb-2">
                    <div>
                      <span className="text-3xl font-bold">{currentValue}</span>
                      <span className="text-muted-foreground"> / {goal.targetValue}</span>
                    </div>
                    <span className={`text-lg font-semibold ${percentage >= 100 ? 'text-green-600' : ''}`}>
                      {percentage}%
                    </span>
                  </div>
                  <Progress 
                    value={percentage} 
                    className="h-2"
                  />
                  {goal.notes && (
                    <p className="text-sm text-muted-foreground mt-2">{goal.notes}</p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Sin objetivos para este mes</h3>
            <p className="text-muted-foreground mb-4">
              Crea objetivos para motivar a tu equipo y hacer seguimiento del progreso.
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Crear Primer Objetivo
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Quick Stats */}
      {progress && (
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Resumen del Mes</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(GOAL_TYPES).map(([key, config]) => {
              const Icon = config.icon;
              const value = progress[key as keyof typeof progress] || 0;
              return (
                <Card key={key}>
                  <CardContent className="py-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${config.bgColor}`}>
                        <Icon className={`h-5 w-5 ${config.color}`} />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{value}</p>
                        <p className="text-sm text-muted-foreground">{config.label}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Create Goal Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Crear Nuevo Objetivo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Tipo de Objetivo</Label>
              <Select
                value={newGoal.goalType}
                onValueChange={(value) => setNewGoal({ ...newGoal, goalType: value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(GOAL_TYPES).map(([key, config]) => (
                    <SelectItem key={key} value={key}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Meta a Alcanzar</Label>
              <Input
                type="number"
                min={1}
                value={newGoal.targetValue}
                onChange={(e) => setNewGoal({ ...newGoal, targetValue: parseInt(e.target.value) || 1 })}
              />
            </div>
            <div className="space-y-2">
              <Label>Notas (opcional)</Label>
              <Textarea
                value={newGoal.notes}
                onChange={(e) => setNewGoal({ ...newGoal, notes: e.target.value })}
                placeholder="Añade notas o contexto para este objetivo..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => createGoalMutation.mutate({
                month: selectedMonth,
                year: selectedYear,
                ...newGoal,
              })}
              disabled={createGoalMutation.isPending}
            >
              {createGoalMutation.isPending ? "Creando..." : "Crear Objetivo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Goal Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Objetivo</DialogTitle>
          </DialogHeader>
          {editingGoal && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Tipo de Objetivo</Label>
                <Input
                  value={GOAL_TYPES[editingGoal.goalType as keyof typeof GOAL_TYPES]?.label || editingGoal.goalType}
                  disabled
                />
              </div>
              <div className="space-y-2">
                <Label>Meta a Alcanzar</Label>
                <Input
                  type="number"
                  min={1}
                  value={editingGoal.targetValue}
                  onChange={(e) => setEditingGoal({ ...editingGoal, targetValue: parseInt(e.target.value) || 1 })}
                />
              </div>
              <div className="space-y-2">
                <Label>Notas (opcional)</Label>
                <Textarea
                  value={editingGoal.notes || ""}
                  onChange={(e) => setEditingGoal({ ...editingGoal, notes: e.target.value })}
                  placeholder="Añade notas o contexto para este objetivo..."
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => updateGoalMutation.mutate({
                goalId: editingGoal.id,
                targetValue: editingGoal.targetValue,
                notes: editingGoal.notes,
              })}
              disabled={updateGoalMutation.isPending}
            >
              {updateGoalMutation.isPending ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
