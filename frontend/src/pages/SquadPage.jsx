import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users } from "lucide-react";
import { PlayerCard } from "@/components/PlayerCard";
import { getPlayers } from "@/lib/api";

export default function SquadPage() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
    fetchPlayers();
  }, []);

  // Group players by position
  const positions = {
    goalkeepers: players.filter(p => p.position === "GK" || p.position === "Воротар"),
    defenders: players.filter(p => p.position === "DEF" || p.position === "Захисник"),
    midfielders: players.filter(p => p.position === "MID" || p.position === "Півзахисник"),
    forwards: players.filter(p => p.position === "FWD" || p.position === "Нападник"),
  };

  const positionLabels = {
    goalkeepers: "Воротарі",
    defenders: "Захисники",
    midfielders: "Півзахисники",
    forwards: "Нападники",
  };

  return (
    <div className="min-h-screen pt-24 pb-20" data-testid="squad-page">
      {/* Header */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="font-heading font-black text-5xl md:text-7xl uppercase tracking-tighter mb-4">
              Наш <span className="text-primary">склад</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl">
              {players.length} гравців у складі команди
            </p>
          </motion.div>
        </div>
      </section>

      {/* Players by position */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {Object.entries(positions).map(([key, posPlayers]) => (
            posPlayers.length > 0 && (
              <section key={key}>
                <h2 className="font-heading font-bold text-2xl md:text-3xl uppercase tracking-tight mb-8 text-primary">
                  {positionLabels[key]}
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                  {posPlayers.map((player, index) => (
                    <PlayerCard key={player.id} player={player} index={index} />
                  ))}
                </div>
              </section>
            )
          ))}

          {players.length === 0 && (
            <div className="text-center py-20 text-muted-foreground">
              <Users className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-xl">Склад команди ще не додано</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
