import { useEffect, useState } from "react";
import { Plus, Trash2, Images, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { getGallery, createGalleryItem, deleteGalleryItem, uploadFile } from "@/lib/api";

export default function AdminGallery() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ type: "photo", url: "", title: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchGallery = async () => {
    try {
      const res = await getGallery();
      setItems(res.data);
    } catch (error) {
      console.error("Error fetching gallery:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await uploadFile(file);
      setForm({ ...form, url: res.data.url });
      toast.success("Файл завантажено");
    } catch (error) {
      toast.error("Помилка завантаження");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.url) {
      toast.error("Завантажте файл");
      return;
    }

    setSubmitting(true);
    try {
      await createGalleryItem(form);
      toast.success("Елемент додано");
      setDialogOpen(false);
      setForm({ type: "photo", url: "", title: "" });
      fetchGallery();
    } catch (error) {
      toast.error("Помилка збереження");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Видалити цей елемент?")) return;
    try {
      await deleteGalleryItem(id);
      toast.success("Елемент видалено");
      fetchGallery();
    } catch (error) {
      toast.error("Помилка видалення");
    }
  };

  const getMediaUrl = (url) => {
    if (url.startsWith('/')) {
      return `${process.env.REACT_APP_BACKEND_URL}${url}`;
    }
    return url;
  };

  const photos = items.filter(item => item.type === "photo");
  const videos = items.filter(item => item.type === "video");

  return (
    <div data-testid="admin-gallery">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-heading font-bold text-3xl uppercase tracking-tight">
          Галерея
        </h1>
        <Button onClick={() => setDialogOpen(true)} className="gap-2" data-testid="add-gallery-btn">
          <Plus className="h-4 w-4" />
          Додати медіа
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : (
        <Tabs defaultValue="photos" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2 mb-8">
            <TabsTrigger value="photos" className="font-heading font-bold uppercase gap-2">
              <Images className="h-4 w-4" />
              Фото ({photos.length})
            </TabsTrigger>
            <TabsTrigger value="videos" className="font-heading font-bold uppercase gap-2">
              <Video className="h-4 w-4" />
              Відео ({videos.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="photos">
            {photos.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {photos.map((item) => (
                  <div key={item.id} className="relative group aspect-square bg-card border border-white/10 overflow-hidden">
                    <img
                      src={getMediaUrl(item.url)}
                      alt={item.title || "Фото"}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors flex items-center justify-center">
                      <Button
                        size="icon"
                        variant="destructive"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    {item.title && (
                      <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                        <p className="text-xs text-white truncate">{item.title}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 text-muted-foreground">
                <Images className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-xl">Фото ще не додано</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="videos">
            {videos.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {videos.map((item) => (
                  <div key={item.id} className="relative group bg-card border border-white/10 overflow-hidden">
                    <div className="aspect-video">
                      <video
                        src={getMediaUrl(item.url)}
                        controls
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3 flex items-center justify-between">
                      <p className="text-sm font-medium truncate">{item.title || "Відео"}</p>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 text-muted-foreground">
                <Video className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-xl">Відео ще не додано</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold uppercase">
              Додати медіа
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Тип</Label>
              <Select
                value={form.type}
                onValueChange={(value) => setForm({ ...form, type: value, url: "" })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="photo">Фото</SelectItem>
                  <SelectItem value="video">Відео</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Файл</Label>
              <div className="space-y-4">
                {form.url && form.type === "photo" && (
                  <img
                    src={getMediaUrl(form.url)}
                    alt="Preview"
                    className="w-full max-h-48 object-contain rounded"
                  />
                )}
                {form.url && form.type === "video" && (
                  <video
                    src={getMediaUrl(form.url)}
                    controls
                    className="w-full max-h-48 rounded"
                  />
                )}
                <Input
                  type="file"
                  accept={form.type === "photo" ? "image/*" : "video/*"}
                  onChange={handleFileUpload}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Назва (необов'язково)</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Опис медіа"
              />
            </div>

            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Скасувати
              </Button>
              <Button type="submit" disabled={submitting || !form.url}>
                {submitting ? "Збереження..." : "Зберегти"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
