import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { getMatches, getPlayers, createMatch, updateMatch, deleteMatch, setMatchday, getMatchday } from "@/lib/api";
import { Pitch8v8 } from "@/components/Pitch8v8";
import { cn } from "@/lib/utils";

const statusOptions = [
  { value: "upcoming", label: "Заплановано" },
  { value: "live", label: "Наживо" },
  { value: "finished", label: "Завершено" },
];

const emptyMatch = {
  opponent: "",
  date: "",
  time: "",
  venue: "",
  status: "upcoming",
  home_score: 0,
  away_score: 0,
  is_home: true,
  lineup: [],
};

export default function AdminMatches() {
  const [matches, setMatches] = useState([]);
  const [players, setPlayers] = useState([]);
  const [currentMatchday, setCurrentMatchday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [lineupDialogOpen, setLineupDialogOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState(null);
  const [form, setForm] = useState(emptyMatch);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [matchesRes, playersRes, matchdayRes] = await Promise.all([
        getMatches(),
        getPlayers(),
        getMatchday(),
      ]);
      setMatches(matchesRes.data);
      setPlayers(playersRes.data);
      setCurrentMatchday(matchdayRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenDialog = (match = null) => {
    if (match) {
      setEditingMatch(match);
      setForm(match);
    } else {
      setEditingMatch(null);
      setForm(emptyMatch);
    }
    setDialogOpen(true);
  };

  const handleOpenLineupDialog = (match) => {
    setEditingMatch(match);
    setForm(match);
    setLineupDialogOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.opponent || !form.date || !form.time) {
      toast.error("Заповніть обов'язкові поля");
      return;
    }

    setSubmitting(true);
    try {
      const data = {
        ...form,
        home_score: parseInt(form.home_score) || 0,
        away_score: parseInt(form.away_score) || 0,
      };

      if (editingMatch) {
        await updateMatch(editingMatch.id, data);
        toast.success("Матч оновлено");
      } else {
        await createMatch(data);
        toast.success("Матч додано");
      }
      setDialogOpen(false);
      fetchData();
    } catch (error) {
      toast.error("Помилка збереження");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveLineup = async () => {
    if (form.lineup.length > 8) {
      toast.error("Максимум 8 гравців у складі");
      return;
    }

    setSubmitting(true);
    try {
      await updateMatch(editingMatch.id, { ...form });
      toast.success("Склад збережено");
      setLineupDialogOpen(false);
      fetchData();
    } catch (error) {
      toast.error("Помилка збереження");
    } finally {
      setSubmitting(false);
    }
  };

  const togglePlayerInLineup = (playerId) => {
    const newLineup = form.lineup.includes(playerId)
      ? form.lineup.filter(id => id !== playerId)
      : form.lineup.length < 8
        ? [...form.lineup, playerId]
        : form.lineup;
    setForm({ ...form, lineup: newLineup });
  };

  const handleSetMatchday = async (matchId) => {
    try {
      await setMatchday(matchId);
      toast.success("День матчу встановлено");
      fetchData();
    } catch (error) {
      toast.error("Помилка");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Видалити цей матч?")) return;
    try {
      await deleteMatch(id);
      toast.success("Матч видалено");
      fetchData();
    } catch (error) {
      toast.error("Помилка видалення");
    }
  };

  const lineupPlayers = players.filter(p => form.lineup?.includes(p.id));

  return (
    <div data-testid="admin-matches">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-heading font-bold text-3xl uppercase tracking-tight">
          Матчі
        </h1>
        <Button onClick={() => handleOpenDialog()} className="gap-2" data-testid="add-match-btn">
          <Plus className="h-4 w-4" />
          Додати матч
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
                  <TableHead>Суперник</TableHead>
                  <TableHead>Дата</TableHead>
                  <TableHead>Час</TableHead>
                  <TableHead>Статус</TableHead>
                  <TableHead className="text-center">Рахунок</TableHead>
                  <TableHead className="text-center">Склад</TableHead>
                  <TableHead className="text-right">Дії</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {matches.map((match) => (
                  <TableRow 
                    key={match.id} 
                    className={cn(
                      "border-white/10",
                      currentMatchday?.id === match.id && "bg-primary/10"
                    )}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {currentMatchday?.id === match.id && (
                          <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                        )}
                        <span className="font-medium">
                          {match.is_home ? "FC Region vs " : ""}{match.opponent}{!match.is_home ? " vs FC Region" : ""}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{match.date}</TableCell>
                    <TableCell>{match.time}</TableCell>
                    <TableCell>
                      <span className={cn(
                        "px-2 py-1 text-xs font-bold uppercase rounded",
                        match.status === "upcoming" && "bg-primary/20 text-primary",
                        match.status === "live" && "bg-green-500/20 text-green-400",
                        match.status === "finished" && "bg-muted text-muted-foreground"
                      )}>
                        {statusOptions.find(s => s.value === match.status)?.label}
                      </span>
                    </TableCell>
                    <TableCell className="text-center font-bold">
                      {match.status !== "upcoming" && `${match.home_score} : ${match.away_score}`}
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleOpenLineupDialog(match)}
                        className="gap-1"
                      >
                        <Users className="h-3 w-3" />
                        {match.lineup?.length || 0}/8
                      </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleSetMatchday(match.id)}
                          title="Встановити як День матчу"
                        >
                          <Star className={cn("h-4 w-4", currentMatchday?.id === match.id && "text-yellow-400 fill-yellow-400")} />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleOpenDialog(match)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() => handleDelete(match.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {matches.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                      Матчів ще не додано
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Match Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold uppercase">
              {editingMatch ? "Редагувати матч" : "Додати матч"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Суперник *</Label>
              <Input
                value={form.opponent}
                onChange={(e) => setForm({ ...form, opponent: e.target.value })}
                placeholder="Назва команди"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Дата *</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Час *</Label>
                <Input
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Місце проведення</Label>
              <Input
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="Стадіон, адреса"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Статус</Label>
                <Select
                  value={form.status}
                  onValueChange={(value) => setForm({ ...form, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Гра</Label>
                <Select
                  value={form.is_home ? "home" : "away"}
                  onValueChange={(value) => setForm({ ...form, is_home: value === "home" })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home">Домашня</SelectItem>
                    <SelectItem value="away">Виїзна</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {form.status !== "upcoming" && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Голи FC Region</Label>
                  <Input
                    type="number"
                    min="0"
                    value={form.is_home ? form.home_score : form.away_score}
                    onChange={(e) => setForm({ 
                      ...form, 
                      [form.is_home ? 'home_score' : 'away_score']: e.target.value 
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Голи суперника</Label>
                  <Input
                    type="number"
                    min="0"
                    value={form.is_home ? form.away_score : form.home_score}
                    onChange={(e) => setForm({ 
                      ...form, 
                      [form.is_home ? 'away_score' : 'home_score']: e.target.value 
                    })}
                  />
                </div>
              </div>
            )}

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

      {/* Lineup Dialog */}
      <Dialog open={lineupDialogOpen} onOpenChange={setLineupDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold uppercase">
              Стартовий склад (8 гравців)
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pitch visualization */}
            <div>
              <h3 className="font-bold mb-4">Візуалізація складу</h3>
              <Pitch8v8 players={lineupPlayers} />
            </div>

            {/* Player selection */}
            <div>
              <h3 className="font-bold mb-4">Оберіть гравців ({form.lineup?.length || 0}/8)</h3>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {players.map((player) => (
                  <div
                    key={player.id}
                    className={cn(
                      "flex items-center gap-3 p-3 border rounded cursor-pointer transition-colors",
                      form.lineup?.includes(player.id)
                        ? "border-primary bg-primary/10"
                        : "border-white/10 hover:border-white/30"
                    )}
                    onClick={() => togglePlayerInLineup(player.id)}
                  >
                    <Checkbox
                      checked={form.lineup?.includes(player.id)}
                      onCheckedChange={() => togglePlayerInLineup(player.id)}
                    />
                    <div className="w-8 h-8 bg-primary rounded flex items-center justify-center text-sm font-bold">
                      {player.number}
                    </div>
                    <div>
                      <p className="font-medium">{player.name}</p>
                      <p className="text-xs text-muted-foreground">{player.position}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4 mt-6">
            <Button variant="outline" onClick={() => setLineupDialogOpen(false)}>
              Скасувати
            </Button>
            <Button onClick={handleSaveLineup} disabled={submitting}>
              {submitting ? "Збереження..." : "Зберегти склад"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
