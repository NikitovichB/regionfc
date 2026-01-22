import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { getPlayers, createPlayer, updatePlayer, deletePlayer, uploadFile } from "@/lib/api";

const positions = [
  { value: "Воротар", label: "Воротар" },
  { value: "Захисник", label: "Захисник" },
  { value: "Півзахисник", label: "Півзахисник" },
  { value: "Нападник", label: "Нападник" },
];

const emptyPlayer = {
  name: "",
  number: "",
  position: "",
  bio: "",
  photo_url: "",
  goals: 0,
  assists: 0,
  matches_played: 0,
  yellow_cards: 0,
  red_cards: 0,
};

export default function AdminPlayers() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [form, setForm] = useState(emptyPlayer);
  const [submitting, setSubmitting] = useState(false);

  const fetchPlayers = async () => {
    try {
      const res = await getPlayers();
      setPlayers(res.data);
    } catch (error) {
      console.error("Error fetching players:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
  }, []);

  const handleOpenDialog = (player = null) => {
    if (player) {
      setEditingPlayer(player);
      setForm(player);
    } else {
      setEditingPlayer(null);
      setForm(emptyPlayer);
    }
    setDialogOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await uploadFile(file);
      setForm({ ...form, photo_url: res.data.url });
      toast.success("Фото завантажено");
    } catch (error) {
      toast.error("Помилка завантаження");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.number || !form.position) {
      toast.error("Заповніть обов'язкові поля");
      return;
    }

    setSubmitting(true);
    try {
      const data = {
        ...form,
        number: parseInt(form.number),
        goals: parseInt(form.goals) || 0,
        assists: parseInt(form.assists) || 0,
        matches_played: parseInt(form.matches_played) || 0,
        yellow_cards: parseInt(form.yellow_cards) || 0,
        red_cards: parseInt(form.red_cards) || 0,
      };

      if (editingPlayer) {
        await updatePlayer(editingPlayer.id, data);
        toast.success("Гравця оновлено");
      } else {
        await createPlayer(data);
        toast.success("Гравця додано");
      }
      setDialogOpen(false);
      fetchPlayers();
    } catch (error) {
      toast.error("Помилка збереження");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Видалити цього гравця?")) return;
    try {
      await deletePlayer(id);
      toast.success("Гравця видалено");
      fetchPlayers();
    } catch (error) {
      toast.error("Помилка видалення");
    }
  };

  return (
    <div data-testid="admin-players">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-heading font-bold text-3xl uppercase tracking-tight">
          Гравці
        </h1>
        <Button onClick={() => handleOpenDialog()} className="gap-2" data-testid="add-player-btn">
          <Plus className="h-4 w-4" />
          Додати гравця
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
                  <TableHead>Фото</TableHead>
                  <TableHead>Ім'я</TableHead>
                  <TableHead>Позиція</TableHead>
                  <TableHead className="text-center">Голи</TableHead>
                  <TableHead className="text-center">Асисти</TableHead>
                  <TableHead className="text-center">Матчі</TableHead>
                  <TableHead className="text-right">Дії</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {players.map((player) => (
                  <TableRow key={player.id} className="border-white/10">
                    <TableCell className="font-bold">{player.number}</TableCell>
                    <TableCell>
                      {player.photo_url ? (
                        <img
                          src={player.photo_url.startsWith('/') ? `${process.env.REACT_APP_BACKEND_URL}${player.photo_url}` : player.photo_url}
                          alt={player.name}
                          className="w-10 h-10 rounded object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-muted rounded flex items-center justify-center text-xs">
                          {player.number}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{player.name}</TableCell>
                    <TableCell>{player.position}</TableCell>
                    <TableCell className="text-center">{player.goals}</TableCell>
                    <TableCell className="text-center">{player.assists}</TableCell>
                    <TableCell className="text-center">{player.matches_played}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleOpenDialog(player)}
                          data-testid={`edit-player-${player.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() => handleDelete(player.id)}
                          data-testid={`delete-player-${player.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {players.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                      Гравців ще не додано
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold uppercase">
              {editingPlayer ? "Редагувати гравця" : "Додати гравця"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Ім'я *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Олександр Шевченко"
                  data-testid="player-name"
                />
              </div>
              <div className="space-y-2">
                <Label>Номер *</Label>
                <Input
                  type="number"
                  value={form.number}
                  onChange={(e) => setForm({ ...form, number: e.target.value })}
                  placeholder="7"
                  data-testid="player-number"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Позиція *</Label>
              <Select
                value={form.position}
                onValueChange={(value) => setForm({ ...form, position: value })}
              >
                <SelectTrigger data-testid="player-position">
                  <SelectValue placeholder="Оберіть позицію" />
                </SelectTrigger>
                <SelectContent>
                  {positions.map((pos) => (
                    <SelectItem key={pos.value} value={pos.value}>
                      {pos.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Фото</Label>
              <div className="flex items-center gap-4">
                {form.photo_url && (
                  <img
                    src={form.photo_url.startsWith('/') ? `${process.env.REACT_APP_BACKEND_URL}${form.photo_url}` : form.photo_url}
                    alt="Preview"
                    className="w-20 h-20 rounded object-cover"
                  />
                )}
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="flex-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Біографія</Label>
              <Textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Інформація про гравця..."
                rows={4}
              />
            </div>

            <div className="grid grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label>Голи</Label>
                <Input
                  type="number"
                  value={form.goals}
                  onChange={(e) => setForm({ ...form, goals: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Асисти</Label>
                <Input
                  type="number"
                  value={form.assists}
                  onChange={(e) => setForm({ ...form, assists: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Матчі</Label>
                <Input
                  type="number"
                  value={form.matches_played}
                  onChange={(e) => setForm({ ...form, matches_played: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>ЖК</Label>
                <Input
                  type="number"
                  value={form.yellow_cards}
                  onChange={(e) => setForm({ ...form, yellow_cards: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>ЧК</Label>
                <Input
                  type="number"
                  value={form.red_cards}
                  onChange={(e) => setForm({ ...form, red_cards: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Скасувати
              </Button>
              <Button type="submit" disabled={submitting} data-testid="save-player-btn">
                {submitting ? "Збереження..." : "Зберегти"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
