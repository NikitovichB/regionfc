import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, Target, Trophy, TrendingUp, TrendingDown } from "lucide-react";
import { getStatistics } from "@/lib/api";

export default function StatisticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getStatistics();
        setStats(res.data);
      } catch (error) {
        console.error("Error fetching statistics:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = stats ? [
    { label: "Матчів зіграно", value: stats.matches_played, icon: BarChart3, color: "text-primary" },
    { label: "Перемоги", value: stats.wins, icon: Trophy, color: "text-green-400" },
    { label: "Нічиї", value: stats.draws, icon: TrendingUp, color: "text-yellow-400" },
    { label: "Поразки", value: stats.losses, icon: TrendingDown, color: "text-red-400" },
    { label: "Голів забито", value: stats.goals_scored, icon: Target, color: "text-primary" },
    { label: "Голів пропущено", value: stats.goals_conceded, icon: Target, color: "text-muted-foreground" },
  ] : [];

  return (
    <div className="min-h-screen pt-24 pb-20" data-testid="statistics-page">
      {/* Header */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="font-heading font-black text-5xl md:text-7xl uppercase tracking-tighter mb-4">
              <span className="text-primary">Статистика</span> команди
            </h1>
            <p className="text-muted-foreground text-lg">
              Показники виступів FC Region
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : stats ? (
          <div className="space-y-12">
            {/* Main stats grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {statCards.map((card, index) => (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card border border-white/10 p-6 md:p-8"
                >
                  <card.icon className={`h-8 w-8 mb-4 ${card.color}`} />
                  <p className="font-heading font-black text-4xl md:text-5xl mb-2">{card.value}</p>
                  <p className="text-sm text-muted-foreground uppercase tracking-wider">{card.label}</p>
                </motion.div>
              ))}
            </div>

            {/* Additional stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-card border border-white/10 p-6 md:p-8"
            >
              <h2 className="font-heading font-bold text-2xl uppercase tracking-tight mb-6">
                Середні показники
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-6 bg-muted/20 rounded">
                  <p className="font-heading font-black text-5xl text-primary mb-2">
                    {stats.avg_goals_per_match}
                  </p>
                  <p className="text-muted-foreground">Голів за матч</p>
                </div>
                
                <div className="text-center p-6 bg-muted/20 rounded">
                  <p className="font-heading font-black text-5xl text-green-400 mb-2">
                    {stats.matches_played > 0 
                      ? Math.round((stats.wins / stats.matches_played) * 100) 
                      : 0}%
                  </p>
                  <p className="text-muted-foreground">Відсоток перемог</p>
                </div>
                
                <div className="text-center p-6 bg-muted/20 rounded">
                  <p className={`font-heading font-black text-5xl mb-2 ${
                    (stats.goals_scored - stats.goals_conceded) >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {stats.goals_scored - stats.goals_conceded >= 0 ? '+' : ''}
                    {stats.goals_scored - stats.goals_conceded}
                  </p>
                  <p className="text-muted-foreground">Різниця м'ячів</p>
                </div>
              </div>
            </motion.div>

            {/* Win/Draw/Loss bar */}
            {stats.matches_played > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="bg-card border border-white/10 p-6 md:p-8"
              >
                <h2 className="font-heading font-bold text-2xl uppercase tracking-tight mb-6">
                  Розподіл результатів
                </h2>
                
                <div className="flex h-8 rounded overflow-hidden">
                  <div 
                    className="bg-green-500 flex items-center justify-center text-xs font-bold"
                    style={{ width: `${(stats.wins / stats.matches_played) * 100}%` }}
                  >
                    {stats.wins > 0 && `${Math.round((stats.wins / stats.matches_played) * 100)}%`}
                  </div>
                  <div 
                    className="bg-yellow-500 flex items-center justify-center text-xs font-bold text-black"
                    style={{ width: `${(stats.draws / stats.matches_played) * 100}%` }}
                  >
                    {stats.draws > 0 && `${Math.round((stats.draws / stats.matches_played) * 100)}%`}
                  </div>
                  <div 
                    className="bg-red-500 flex items-center justify-center text-xs font-bold"
                    style={{ width: `${(stats.losses / stats.matches_played) * 100}%` }}
                  >
                    {stats.losses > 0 && `${Math.round((stats.losses / stats.matches_played) * 100)}%`}
                  </div>
                </div>
                
                <div className="flex gap-6 mt-4 text-sm">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-green-500 rounded" />
                    Перемоги
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-yellow-500 rounded" />
                    Нічиї
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-red-500 rounded" />
                    Поразки
                  </span>
                </div>
              </motion.div>
            )}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <BarChart3 className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <p className="text-xl">Статистика поки недоступна</p>
          </div>
        )}
      </section>
    </div>
  );
}
