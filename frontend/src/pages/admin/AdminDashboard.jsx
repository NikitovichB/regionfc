import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Calendar, Trophy, Newspaper, Images, FileText } from "lucide-react";
import { getPlayers, getMatches, getLeague, getNews, getGallery, getApplications } from "@/lib/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    players: 0,
    matches: 0,
    league: 0,
    news: 0,
    gallery: 0,
    applications: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [playersRes, matchesRes, leagueRes, newsRes, galleryRes, appsRes] = await Promise.all([
          getPlayers(),
          getMatches(),
          getLeague(),
          getNews(),
          getGallery(),
          getApplications(),
        ]);
        setStats({
          players: playersRes.data.length,
          matches: matchesRes.data.length,
          league: leagueRes.data.length,
          news: newsRes.data.length,
          gallery: galleryRes.data.length,
          applications: appsRes.data.filter(a => a.status === "new").length,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { title: "Гравці", value: stats.players, icon: Users, href: "/admin/players", color: "bg-blue-500" },
    { title: "Матчі", value: stats.matches, icon: Calendar, href: "/admin/matches", color: "bg-green-500" },
    { title: "Таблиця", value: stats.league, icon: Trophy, href: "/admin/league", color: "bg-yellow-500" },
    { title: "Новини", value: stats.news, icon: Newspaper, href: "/admin/news", color: "bg-purple-500" },
    { title: "Галерея", value: stats.gallery, icon: Images, href: "/admin/gallery", color: "bg-pink-500" },
    { title: "Нові заявки", value: stats.applications, icon: FileText, href: "/admin/applications", color: "bg-red-500" },
  ];

  return (
    <div data-testid="admin-dashboard">
      <h1 className="font-heading font-bold text-3xl uppercase tracking-tight mb-8">
        Панель керування
      </h1>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                to={card.href}
                className="block bg-card border border-white/10 p-6 hover:border-primary/50 transition-colors group"
                data-testid={`dashboard-${card.title.toLowerCase()}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm uppercase tracking-wider mb-2">
                      {card.title}
                    </p>
                    <p className="font-heading font-black text-4xl">{card.value}</p>
                  </div>
                  <div className={`w-12 h-12 ${card.color} rounded flex items-center justify-center`}>
                    <card.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
