import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { getNews, createNews, updateNews, deleteNews, uploadFile } from "@/lib/api";
import { format, parseISO } from "date-fns";
import { uk } from "date-fns/locale";

const emptyNews = {
  title: "",
  content: "",
  cover_image: "",
};

export default function AdminNews() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNews, setEditingNews] = useState(null);
  const [form, setForm] = useState(emptyNews);
  const [submitting, setSubmitting] = useState(false);

  const fetchNews = async () => {
    try {
      const res = await getNews();
      setNews(res.data);
    } catch (error) {
      console.error("Error fetching news:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleOpenDialog = (item = null) => {
    if (item) {
      setEditingNews(item);
      setForm(item);
    } else {
      setEditingNews(null);
      setForm(emptyNews);
    }
    setDialogOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await uploadFile(file);
      setForm({ ...form, cover_image: res.data.url });
      toast.success("Зображення завантажено");
    } catch (error) {
      toast.error("Помилка завантаження");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content) {
      toast.error("Заповніть обов'язкові поля");
      return;
    }

    setSubmitting(true);
    try {
      if (editingNews) {
        await updateNews(editingNews.id, form);
        toast.success("Новину оновлено");
      } else {
        await createNews(form);
        toast.success("Новину додано");
      }
      setDialogOpen(false);
      fetchNews();
    } catch (error) {
      toast.error("Помилка збереження");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Видалити цю новину?")) return;
    try {
      await deleteNews(id);
      toast.success("Новину видалено");
      fetchNews();
    } catch (error) {
      toast.error("Помилка видалення");
    }
  };

  const formatDate = (dateStr) => {
    try {
      return format(parseISO(dateStr), "d MMM yyyy, HH:mm", { locale: uk });
    } catch {
      return dateStr;
    }
  };

  return (
    <div data-testid="admin-news">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-heading font-bold text-3xl uppercase tracking-tight">
          Новини
        </h1>
        <Button onClick={() => handleOpenDialog()} className="gap-2" data-testid="add-news-btn">
          <Plus className="h-4 w-4" />
          Додати новину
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
                  <TableHead>Обкладинка</TableHead>
                  <TableHead>Заголовок</TableHead>
                  <TableHead>Дата</TableHead>
                  <TableHead className="text-right">Дії</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {news.map((item) => (
                  <TableRow key={item.id} className="border-white/10">
                    <TableCell>
                      {item.cover_image ? (
                        <img
                          src={item.cover_image.startsWith('/') ? `${process.env.REACT_APP_BACKEND_URL}${item.cover_image}` : item.cover_image}
                          alt={item.title}
                          className="w-20 h-12 rounded object-cover"
                        />
                      ) : (
                        <div className="w-20 h-12 bg-muted rounded" />
                      )}
                    </TableCell>
                    <TableCell className="font-medium max-w-md truncate">{item.title}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(item.created_at)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleOpenDialog(item)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {news.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                      Новин ще не додано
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
              {editingNews ? "Редагувати новину" : "Додати новину"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Заголовок *</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Заголовок новини"
              />
            </div>

            <div className="space-y-2">
              <Label>Обкладинка</Label>
              <div className="flex items-center gap-4">
                {form.cover_image && (
                  <img
                    src={form.cover_image.startsWith('/') ? `${process.env.REACT_APP_BACKEND_URL}${form.cover_image}` : form.cover_image}
                    alt="Preview"
                    className="w-32 h-20 rounded object-cover"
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
              <Label>Текст новини *</Label>
              <Textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Текст новини..."
                rows={10}
              />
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
