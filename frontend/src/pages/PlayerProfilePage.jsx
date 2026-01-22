import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Target, Award, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPlayer } from "@/lib/api";

const positionLabels = {
  "GK": "Воротар",
  "Воротар": "Воротар",
  "DEF": "Захисник",
  "Захисник": "Захисник",
  "MID": "Півзахисник",
  "Півзахисник": "Півзахисник",
  "FWD": "Нападник",
  "Нападник": "Нападник",
};

export default function PlayerProfilePage() {
  const { id } = useParams();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlayer = async () => {
      try {
        const res = await getPlayer(id);
        setPlayer(res.data);
      } catch (error) {
        console.error("Error fetching player:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlayer();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!player) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <p className="text-xl text-muted-foreground mb-4">Гравця не знайдено</p>
        <Button asChild>
          <Link to="/squad">Повернутися до складу</Link>
        </Button>
      </div>
    );
  }

  const stats = [
    { icon: Target, label: "Голи", value: player.goals || 0 },
    { icon: Award, label: "Асисти", value: player.assists || 0 },
    { icon: Target, label: "Матчі", value: player.matches_played || 0 },
    { icon: AlertTriangle, label: "Жовті картки", value: player.yellow_cards || 0, color: "text-yellow-500" },
    { icon: AlertTriangle, label: "Червоні картки", value: player.red_cards || 0, color: "text-red-500" },
  ];

  return (
    <div className="min-h-screen pt-20" data-testid="player-profile-page">
      {/* Hero */}
      <section className="relative min-h-[60vh] md:min-h-[70vh] flex items-end">
        {/* Background */}
        <div className="absolute inset-0">
          {player.photo_url ? (
            <img
              src={player.photo_url.startsWith('/') ? `${process.env.REACT_APP_BACKEND_URL}${player.photo_url}` : player.photo_url}
              alt={player.name}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <span className="font-heading font-black text-[20rem] text-white/5">
                {player.number}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        </div>

        {/* Back button */}
        <div className="absolute top-24 left-4 sm:left-8 z-10">
          <Button asChild variant="ghost" className="gap-2">
            <Link to="/squad">
              <ArrowLeft className="h-4 w-4" />
              Склад
            </Link>
          </Button>
        </div>

        {/* Player number watermark */}
        <div className="absolute top-1/2 right-8 -translate-y-1/2 hidden lg:block">
          <span className="font-heading font-black text-[20rem] text-white/5 leading-none">
            {player.number}
          </span>
        </div>

        {/* Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-primary font-bold uppercase tracking-widest mb-2">
              {positionLabels[player.position] || player.position}
            </p>
            <h1 className="font-heading font-black text-5xl md:text-7xl lg:text-8xl uppercase tracking-tighter mb-4">
              {player.name}
            </h1>
            <p className="font-heading text-6xl md:text-8xl text-primary">
              #{player.number}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 md:py-20 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading font-bold text-2xl uppercase tracking-tight mb-8">
            Статистика
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-card border border-white/5 p-6 text-center"
              >
                <stat.icon className={`h-6 w-6 mx-auto mb-3 ${stat.color || 'text-primary'}`} />
                <p className="font-heading font-black text-4xl mb-1">{stat.value}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Biography */}
      {player.bio && (
        <section className="py-12 md:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading font-bold text-2xl uppercase tracking-tight mb-8">
              Біографія
            </h2>
            <div className="prose prose-invert prose-lg max-w-none">
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {player.bio}
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
