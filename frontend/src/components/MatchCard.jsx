import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, MapPin, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import { uk } from "date-fns/locale";

const statusStyles = {
  upcoming: "bg-primary/20 text-primary border-primary/50",
  live: "bg-green-500/20 text-green-400 border-green-500/50 animate-pulse",
  finished: "bg-muted text-muted-foreground border-muted",
};

const statusLabels = {
  upcoming: "Незабаром",
  live: "Наживо",
  finished: "Завершено",
};

export const MatchCard = ({ match, index = 0, featured = false }) => {
  const formatDate = (dateStr) => {
    try {
      return format(parseISO(dateStr), "d MMMM yyyy", { locale: uk });
    } catch {
      return dateStr;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link
        to={`/match/${match.id}`}
        className={cn(
          "block bg-card/50 backdrop-blur-sm border border-white/10 p-6 hover:bg-card/80 transition-all group",
          featured && "lg:col-span-2"
        )}
        data-testid={`match-card-${match.id}`}
      >
        {/* Status badge */}
        <div className="flex items-center justify-between mb-4">
          <span className={cn(
            "px-3 py-1 text-xs font-bold uppercase tracking-wider border rounded-full",
            statusStyles[match.status]
          )}>
            {statusLabels[match.status]}
          </span>
          <div className="flex items-center gap-4 text-muted-foreground text-sm">
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {formatDate(match.date)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {match.time}
            </span>
          </div>
        </div>

        {/* Teams */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 text-center">
            <div className="w-16 h-16 mx-auto bg-primary rounded flex items-center justify-center mb-2">
              <span className="font-heading font-black text-xl text-white">FC</span>
            </div>
            <p className="font-heading font-bold uppercase text-lg">
              {match.is_home ? "FC Region" : match.opponent}
            </p>
          </div>

          {/* Score */}
          <div className="flex-shrink-0 text-center">
            {match.status === "finished" || match.status === "live" ? (
              <div className="flex items-center gap-2">
                <span className="font-heading font-black text-4xl lg:text-5xl">
                  {match.is_home ? match.home_score : match.away_score}
                </span>
                <span className="font-heading text-2xl text-muted-foreground">:</span>
                <span className="font-heading font-black text-4xl lg:text-5xl">
                  {match.is_home ? match.away_score : match.home_score}
                </span>
              </div>
            ) : (
              <span className="font-heading font-bold text-2xl text-muted-foreground">VS</span>
            )}
          </div>

          <div className="flex-1 text-center">
            <div className="w-16 h-16 mx-auto bg-muted rounded flex items-center justify-center mb-2">
              <span className="font-heading font-bold text-sm text-muted-foreground">
                {(match.is_home ? match.opponent : "FC Region").substring(0, 3).toUpperCase()}
              </span>
            </div>
            <p className="font-heading font-bold uppercase text-lg">
              {match.is_home ? match.opponent : "FC Region"}
            </p>
          </div>
        </div>

        {/* Venue */}
        {match.venue && (
          <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-center gap-2 text-muted-foreground text-sm">
            <MapPin className="h-4 w-4" />
            <span>{match.venue}</span>
          </div>
        )}
      </Link>
    </motion.div>
  );
};
