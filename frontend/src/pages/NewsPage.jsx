import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Newspaper, Calendar } from "lucide-react";
import { getNews } from "@/lib/api";
import { format, parseISO } from "date-fns";
import { uk } from "date-fns/locale";

export default function NewsPage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
    fetchNews();
  }, []);

  const formatDate = (dateStr) => {
    try {
      return format(parseISO(dateStr), "d MMMM yyyy", { locale: uk });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20" data-testid="news-page">
      {/* Header */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="font-heading font-black text-5xl md:text-7xl uppercase tracking-tighter mb-4">
              <span className="text-primary">Новини</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Останні події та оновлення команди
            </p>
          </motion.div>
        </div>
      </section>

      {/* News Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : news.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {news.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  to={`/news/${item.id}`}
                  className="group block bg-card border border-white/10 overflow-hidden hover:border-primary/50 transition-colors"
                  data-testid={`news-card-${item.id}`}
                >
                  {/* Image */}
                  <div className="aspect-video relative overflow-hidden">
                    {item.cover_image ? (
                      <img
                        src={item.cover_image.startsWith('/') ? `${process.env.REACT_APP_BACKEND_URL}${item.cover_image}` : item.cover_image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        <Newspaper className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                      <Calendar className="h-4 w-4" />
                      {formatDate(item.created_at)}
                    </div>
                    <h2 className="font-heading font-bold text-xl uppercase group-hover:text-primary transition-colors line-clamp-2">
                      {item.title}
                    </h2>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <Newspaper className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <p className="text-xl">Новин поки немає</p>
          </div>
        )}
      </section>
    </div>
  );
}
