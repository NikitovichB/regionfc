import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const positionColors = {
  "GK": "from-yellow-500/20 to-yellow-600/20 border-yellow-500/50",
  "Воротар": "from-yellow-500/20 to-yellow-600/20 border-yellow-500/50",
  "DEF": "from-blue-500/20 to-blue-600/20 border-blue-500/50",
  "Захисник": "from-blue-500/20 to-blue-600/20 border-blue-500/50",
  "MID": "from-green-500/20 to-green-600/20 border-green-500/50",
  "Півзахисник": "from-green-500/20 to-green-600/20 border-green-500/50",
  "FWD": "from-red-500/20 to-red-600/20 border-red-500/50",
  "Нападник": "from-red-500/20 to-red-600/20 border-red-500/50",
};

const positionLabels = {
  "GK": "ВР",
  "Воротар": "ВР",
  "DEF": "ЗАХ",
  "Захисник": "ЗАХ",
  "MID": "ПЗ",
  "Півзахисник": "ПЗ",
  "FWD": "НАП",
  "Нападник": "НАП",
};

export const PlayerCard = ({ player, index = 0 }) => {
  const colorClass = positionColors[player.position] || "from-gray-500/20 to-gray-600/20 border-gray-500/50";
  const posLabel = positionLabels[player.position] || player.position;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -5 }}
    >
      <Link
        to={`/player/${player.id}`}
        className={cn(
          "block relative overflow-hidden bg-gradient-to-br border rounded-none transition-all duration-300 group",
          colorClass
        )}
        data-testid={`player-card-${player.id}`}
      >
        {/* Player number */}
        <div className="absolute top-4 right-4 z-10">
          <span className="font-heading font-black text-6xl text-white/10 group-hover:text-white/20 transition-colors">
            {player.number}
          </span>
        </div>

        {/* Image */}
        <div className="aspect-[3/4] relative overflow-hidden">
          {player.photo_url ? (
            <img
              src={player.photo_url.startsWith('/') ? `${process.env.REACT_APP_BACKEND_URL}${player.photo_url}` : player.photo_url}
              alt={player.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <span className="font-heading font-black text-8xl text-white/10">
                {player.number}
              </span>
            </div>
          )}
          
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        </div>

        {/* Info */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-primary mb-1">
                {posLabel}
              </p>
              <h3 className="font-heading font-bold text-xl uppercase text-white group-hover:text-primary transition-colors">
                {player.name}
              </h3>
            </div>
            <div className="text-right">
              <span className="font-heading font-black text-4xl text-white">
                #{player.number}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};
