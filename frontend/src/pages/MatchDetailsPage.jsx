import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pitch8v8 } from "@/components/Pitch8v8";
import { getMatch, getPlayers } from "@/lib/api";
import { format, parseISO } from "date-fns";
import { uk } from "date-fns/locale";
import { cn } from "@/lib/utils";

const statusStyles = {
  upcoming: "bg-primary/20 text-primary border-primary/50",
  live: "bg-green-500/20 text-green-400 border-green-500/50 animate-pulse",
  finished: "bg-muted text-muted-foreground border-muted",
};

const statusLabels = {
  upcoming: "Незабаром",
  live: "НАЖИВО",
  finished: "Завершено",
};

export default function MatchDetailsPage() {
  const { id } = useParams();
  const [match, setMatch] = useState(null);
  const [allPlayers, setAllPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [matchRes, playersRes] = await Promise.all([
          getMatch(id),
          getPlayers(),
        ]);
        setMatch(matchRes.data);
        setAllPlayers(playersRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <p className="text-xl text-muted-foreground mb-4">Матч не знайдено</p>
        <Button asChild>
          <Link to="/matches">Повернутися до матчів</Link>
        </Button>
      </div>
    );
  }

  const formatDate = (dateStr) => {
    try {
      return format(parseISO(dateStr), "EEEE, d MMMM yyyy", { locale: uk });
    } catch {
      return dateStr;
    }
  };

  // Get lineup players
  const lineupPlayers = match.lineup
    ? allPlayers.filter(p => match.lineup.includes(p.id))
    : [];

  return (
    <div className="min-h-screen pt-20" data-testid="match-details-page">
      {/* Back button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Button asChild variant="ghost" className="gap-2">
          <Link to="/matches">
            <ArrowLeft className="h-4 w-4" />
            Матчі
          </Link>
        </Button>
      </div>

      {/* Match Header */}
      <section className="py-12 md:py-20 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            {/* Status */}
            <span className={cn(
              "inline-block px-4 py-2 text-sm font-bold uppercase tracking-wider border rounded-full mb-8",
              statusStyles[match.status]
            )}>
              {statusLabels[match.status]}
            </span>

            {/* Teams & Score */}
            <div className="flex items-center justify-center gap-6 md:gap-12 mb-8">
              {/* Home team */}
              <div className="flex-1 text-center">
                <div className="w-20 h-20 md:w-28 md:h-28 mx-auto bg-primary rounded flex items-center justify-center mb-4">
                  <span className="font-heading font-black text-2xl md:text-4xl text-white">FC</span>
                </div>
                <p className="font-heading font-bold text-xl md:text-2xl uppercase">
                  {match.is_home ? "FC Region" : match.opponent}
                </p>
                {match.is_home && <p className="text-xs text-muted-foreground uppercase mt-1">Дома</p>}
              </div>

              {/* Score */}
              <div className="flex-shrink-0">
                {match.status === "finished" || match.status === "live" ? (
                  <div className="flex items-center gap-4">
                    <span className="font-heading font-black text-6xl md:text-8xl">
                      {match.home_score}
                    </span>
                    <span className="font-heading text-4xl text-muted-foreground">:</span>
                    <span className="font-heading font-black text-6xl md:text-8xl">
                      {match.away_score}
                    </span>
                  </div>
                ) : (
                  <span className="font-heading font-bold text-4xl text-muted-foreground">VS</span>
                )}
              </div>

              {/* Away team */}
              <div className="flex-1 text-center">
                <div className="w-20 h-20 md:w-28 md:h-28 mx-auto bg-muted rounded flex items-center justify-center mb-4">
                  <span className="font-heading font-bold text-lg text-muted-foreground">
                    {(match.is_home ? match.opponent : "FC Region").substring(0, 3).toUpperCase()}
                  </span>
                </div>
                <p className="font-heading font-bold text-xl md:text-2xl uppercase">
                  {match.is_home ? match.opponent : "FC Region"}
                </p>
                {!match.is_home && <p className="text-xs text-muted-foreground uppercase mt-1">Дома</p>}
              </div>
            </div>

            {/* Match info */}
            <div className="flex flex-wrap items-center justify-center gap-6 text-muted-foreground">
              <span className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                {formatDate(match.date)}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                {match.time}
              </span>
              {match.venue && (
                <span className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  {match.venue}
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Lineup */}
      <section className="py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading font-bold text-2xl md:text-3xl uppercase tracking-tight mb-8 text-center">
            Стартовий склад
          </h2>
          
          {lineupPlayers.length > 0 ? (
            <Pitch8v8 
              players={lineupPlayers}
              onPlayerClick={(player) => window.location.href = `/player/${player.id}`}
            />
          ) : (
            <div className="aspect-[3/4] max-w-md mx-auto bg-card/50 border border-white/10 rounded flex items-center justify-center">
              <p className="text-muted-foreground">Склад ще не визначено</p>
            </div>
          )}

          {/* Lineup list */}
          {lineupPlayers.length > 0 && (
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              {lineupPlayers.map((player) => (
                <Link
                  key={player.id}
                  to={`/player/${player.id}`}
                  className="flex items-center gap-3 p-3 bg-card/50 border border-white/10 hover:border-primary/50 transition-colors"
                >
                  <div className="w-10 h-10 bg-primary rounded flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-white">{player.number}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold truncate">{player.name}</p>
                    <p className="text-xs text-muted-foreground">{player.position}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
