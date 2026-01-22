import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { getLeague, createLeagueTeam, updateLeagueTeam, deleteLeagueTeam } from "@/lib/api";
import { cn } from "@/lib/utils";

const emptyTeam = {
  name: "",
  matches_played: 0,
  wins: 0,
  draws: 0,
  losses: 0,
  goals_for: 0,
  goals_against: 0,
  points: 0,
  position: 1,
};

export default function AdminLeague() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [form, setForm] = useState(emptyTeam);
  const [submitting, setSubmitting] = useState(false);

  const fetchTeams = async () => {
    try {
      const res = await getLeague();
      setTeams(res.data);
    } catch (error) {
      console.error("Error fetching league:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleOpenDialog = (team = null) => {
    if (team) {
      setEditingTeam(team);
      setForm(team);
    } else {
      setEditingTeam(null);
      setForm({ ...emptyTeam, position: teams.length + 1 });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) {
      toast.error("Введіть назву команди");
      return;
    }

    setSubmitting(true);
    try {
      const data = {
        ...form,
        matches_played: parseInt(form.matches_played) || 0,
        wins: parseInt(form.wins) || 0,
        draws: parseInt(form.draws) || 0,
        losses: parseInt(form.losses) || 0,
        goals_for: parseInt(form.goals_for) || 0,
        goals_against: parseInt(form.goals_against) || 0,
        points: parseInt(form.points) || 0,
        position: parseInt(form.position) || 1,
      };

      if (editingTeam) {
        await updateLeagueTeam(editingTeam.id, data);
        toast.success("Команду оновлено");
      } else {
        await createLeagueTeam(data);
        toast.success("Команду додано");
      }
      setDialogOpen(false);
      fetchTeams();
    } catch (error) {
      toast.error("Помилка збереження");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Видалити цю команду з таблиці?")) return;
    try {
      await deleteLeagueTeam(id);
      toast.success("Команду видалено");
      fetchTeams();
    } catch (error) {
      toast.error("Помилка видалення");
    }
  };

  // Calculate points automatically
  const calculatePoints = (wins, draws) => {
    return (parseInt(wins) || 0) * 3 + (parseInt(draws) || 0);
  };

  return (
    <div data-testid="admin-league">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-heading font-bold text-3xl uppercase tracking-tight">
          Турнірна таблиця
        </h1>
        <Button onClick={() => handleOpenDialog()} className="gap-2" data-testid="add-team-btn">
          <Plus className="h-4 w-4" />
          Додати команду
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : (
        <div className="bg-card border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10">
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Команда</TableHead>
                  <TableHead className="text-center">М</TableHead>
                  <TableHead className="text-center">В</TableHead>
                  <TableHead className="text-center">Н</TableHead>
                  <TableHead className="text-center">П</TableHead>
                  <TableHead className="text-center">ГЗ</TableHead>
                  <TableHead className="text-center">ГП</TableHead>
                  <TableHead className="text-center">О</TableHead>
                  <TableHead className="text-right">Дії</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teams.map((team) => {
                  const isOurTeam = team.name === "FC Region" || team.name.toLowerCase().includes("region");
                  return (
                    <TableRow 
                      key={team.id} 
                      className={cn(
                        "border-white/10",
                        isOurTeam && "bg-primary/10"
                      )}
                    >
                      <TableCell className="font-bold">{team.position}</TableCell>
                      <TableCell className="font-medium">{team.name}</TableCell>
                      <TableCell className="text-center">{team.matches_played}</TableCell>
                      <TableCell className="text-center text-green-400">{team.wins}</TableCell>
                      <TableCell className="text-center text-yellow-400">{team.draws}</TableCell>
                      <TableCell className="text-center text-red-400">{team.losses}</TableCell>
                      <TableCell className="text-center">{team.goals_for}</TableCell>
                      <TableCell className="text-center">{team.goals_against}</TableCell>
                      <TableCell className="text-center font-bold">{team.points}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleOpenDialog(team)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive"
                            onClick={() => handleDelete(team.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {teams.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-12 text-muted-foreground">
                      Команд ще не додано
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold uppercase">
              {editingTeam ? "Редагувати команду" : "Додати команду"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Назва команди *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="FC Team"
                />
              </div>
              <div className="space-y-2">
                <Label>Позиція</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Матчі</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.matches_played}
                  onChange={(e) => setForm({ ...form, matches_played: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Перемоги</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.wins}
                  onChange={(e) => {
                    const wins = e.target.value;
                    setForm({ 
                      ...form, 
                      wins,
                      points: calculatePoints(wins, form.draws)
                    });
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label>Нічиї</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.draws}
                  onChange={(e) => {
                    const draws = e.target.value;
                    setForm({ 
                      ...form, 
                      draws,
                      points: calculatePoints(form.wins, draws)
                    });
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label>Поразки</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.losses}
                  onChange={(e) => setForm({ ...form, losses: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Голи забиті</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.goals_for}
                  onChange={(e) => setForm({ ...form, goals_for: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Голи пропущені</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.goals_against}
                  onChange={(e) => setForm({ ...form, goals_against: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Очки</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.points}
                  onChange={(e) => setForm({ ...form, points: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Скасувати
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Збереження..." : "Зберегти"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
