import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Images, Video, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getGallery } from "@/lib/api";

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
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
    fetchGallery();
  }, []);

  const photos = items.filter(item => item.type === "photo");
  const videos = items.filter(item => item.type === "video");

  const getMediaUrl = (url) => {
    if (url.startsWith('/')) {
      return `${process.env.REACT_APP_BACKEND_URL}${url}`;
    }
    return url;
  };

  return (
    <div className="min-h-screen pt-24 pb-20" data-testid="gallery-page">
      {/* Header */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="font-heading font-black text-5xl md:text-7xl uppercase tracking-tighter mb-4">
              <span className="text-primary">Галерея</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Фото та відео з життя команди
            </p>
          </motion.div>
        </div>
      </section>

      {/* Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : (
          <Tabs defaultValue="photos" className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-2 mb-8">
              <TabsTrigger value="photos" className="font-heading font-bold uppercase gap-2" data-testid="photos-tab">
                <Images className="h-4 w-4" />
                Фото ({photos.length})
              </TabsTrigger>
              <TabsTrigger value="videos" className="font-heading font-bold uppercase gap-2" data-testid="videos-tab">
                <Video className="h-4 w-4" />
                Відео ({videos.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="photos">
              {photos.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {photos.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className="aspect-square relative group cursor-pointer overflow-hidden bg-card"
                      onClick={() => setSelectedItem(item)}
                      data-testid={`gallery-photo-${item.id}`}
                    >
                      <img
                        src={getMediaUrl(item.url)}
                        alt={item.title || "Фото"}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                        <Images className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      {item.title && (
                        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                          <p className="text-sm text-white truncate">{item.title}</p>
                        </div>
                      )}
                    </motion.div>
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
                  {videos.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="aspect-video bg-card border border-white/10 overflow-hidden"
                      data-testid={`gallery-video-${item.id}`}
                    >
                      <video
                        src={getMediaUrl(item.url)}
                        controls
                        className="w-full h-full object-cover"
                      />
                      {item.title && (
                        <div className="p-3 border-t border-white/10">
                          <p className="text-sm font-medium truncate">{item.title}</p>
                        </div>
                      )}
                    </motion.div>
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
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setSelectedItem(null)}
          >
            <button
              className="absolute top-4 right-4 p-2 text-white/70 hover:text-white transition-colors"
              onClick={() => setSelectedItem(null)}
            >
              <X className="h-8 w-8" />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={getMediaUrl(selectedItem.url)}
              alt={selectedItem.title || "Фото"}
              className="max-w-full max-h-[90vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
