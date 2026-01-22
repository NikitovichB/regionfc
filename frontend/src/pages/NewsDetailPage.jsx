import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getNewsItem } from "@/lib/api";
import { format, parseISO } from "date-fns";
import { uk } from "date-fns/locale";

export default function NewsDetailPage() {
  const { id } = useParams();
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await getNewsItem(id);
        setNews(res.data);
      } catch (error) {
        console.error("Error fetching news:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!news) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <p className="text-xl text-muted-foreground mb-4">Новину не знайдено</p>
        <Button asChild>
          <Link to="/news">Повернутися до новин</Link>
        </Button>
      </div>
    );
  }

  const formatDate = (dateStr) => {
    try {
      return format(parseISO(dateStr), "d MMMM yyyy, HH:mm", { locale: uk });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen pt-20" data-testid="news-detail-page">
      {/* Back button */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Button asChild variant="ghost" className="gap-2">
          <Link to="/news">
            <ArrowLeft className="h-4 w-4" />
            Новини
          </Link>
        </Button>
      </div>

      {/* Article */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header */}
          <header className="mb-8">
            <div className="flex items-center gap-2 text-muted-foreground mb-4">
              <Calendar className="h-4 w-4" />
              {formatDate(news.created_at)}
            </div>
            <h1 className="font-heading font-black text-4xl md:text-5xl uppercase tracking-tighter">
              {news.title}
            </h1>
          </header>

          {/* Cover image */}
          {news.cover_image && (
            <div className="aspect-video mb-8 overflow-hidden">
              <img
                src={news.cover_image.startsWith('/') ? `${process.env.REACT_APP_BACKEND_URL}${news.cover_image}` : news.cover_image}
                alt={news.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Content */}
          <div className="prose prose-invert prose-lg max-w-none">
            <div className="text-foreground leading-relaxed whitespace-pre-wrap">
              {news.content}
            </div>
          </div>
        </motion.div>
      </article>
    </div>
  );
}
