import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// Formation positions for 8v8 (3-2-2 + GK)
const FORMATION_POSITIONS = {
  GK: { top: "85%", left: "50%" },
  DEF1: { top: "65%", left: "20%" },
  DEF2: { top: "65%", left: "50%" },
  DEF3: { top: "65%", left: "80%" },
  MID1: { top: "45%", left: "35%" },
  MID2: { top: "45%", left: "65%" },
  FWD1: { top: "25%", left: "35%" },
  FWD2: { top: "25%", left: "65%" },
};

const POSITION_MAP = {
  "GK": "GK",
  "DEF": ["DEF1", "DEF2", "DEF3"],
  "MID": ["MID1", "MID2"],
  "FWD": ["FWD1", "FWD2"],
};

export const Pitch8v8 = ({ players = [], onPlayerClick, className }) => {
  // Map players to positions
  const positionedPlayers = [];
  const usedPositions = { DEF: 0, MID: 0, FWD: 0 };

  players.forEach((player) => {
    let posKey;
    if (player.position === "GK" || player.position === "Воротар") {
      posKey = "GK";
    } else if (player.position === "DEF" || player.position === "Захисник") {
      const idx = usedPositions.DEF;
      if (idx < 3) {
        posKey = POSITION_MAP.DEF[idx];
        usedPositions.DEF++;
      }
    } else if (player.position === "MID" || player.position === "Півзахисник") {
      const idx = usedPositions.MID;
      if (idx < 2) {
        posKey = POSITION_MAP.MID[idx];
        usedPositions.MID++;
      }
    } else if (player.position === "FWD" || player.position === "Нападник") {
      const idx = usedPositions.FWD;
      if (idx < 2) {
        posKey = POSITION_MAP.FWD[idx];
        usedPositions.FWD++;
      }
    }

    if (posKey && FORMATION_POSITIONS[posKey]) {
      positionedPlayers.push({
        ...player,
        position_coords: FORMATION_POSITIONS[posKey],
      });
    }
  });

  return (
    <div
      className={cn(
        "relative w-full aspect-[3/4] pitch-bg rounded-lg overflow-hidden",
        className
      )}
      data-testid="pitch-8v8"
    >
      {/* Field markings */}
      <div className="absolute inset-0 p-4">
        {/* Center line */}
        <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-white/30" />
        
        {/* Center circle */}
        <div className="absolute top-1/2 left-1/2 w-24 h-24 -translate-x-1/2 -translate-y-1/2 border-2 border-white/30 rounded-full" />
        <div className="absolute top-1/2 left-1/2 w-3 h-3 -translate-x-1/2 -translate-y-1/2 bg-white/30 rounded-full" />

        {/* Top penalty area */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-48 h-20 border-2 border-white/30 border-t-0" />
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-10 border-2 border-white/30 border-t-0" />

        {/* Bottom penalty area */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-48 h-20 border-2 border-white/30 border-b-0" />
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-24 h-10 border-2 border-white/30 border-b-0" />

        {/* Field border */}
        <div className="absolute inset-4 border-2 border-white/30 rounded" />
      </div>

      {/* Players */}
      {positionedPlayers.map((player, index) => (
        <motion.div
          key={player.id || index}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: index * 0.1 }}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
          style={{
            top: player.position_coords.top,
            left: player.position_coords.left,
          }}
          onClick={() => onPlayerClick?.(player)}
          data-testid={`pitch-player-${player.number || index}`}
        >
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-primary border-2 border-white shadow-lg flex items-center justify-center text-white font-bold text-sm md:text-base group-hover:scale-110 transition-transform glow-blue">
            {player.number || "?"}
          </div>
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span className="text-xs font-bold text-white bg-black/60 px-2 py-0.5 rounded">
              {player.name?.split(" ").pop() || "Гравець"}
            </span>
          </div>
        </motion.div>
      ))}

      {/* Empty state */}
      {positionedPlayers.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-white/50 font-heading uppercase">Склад не обрано</p>
        </div>
      )}
    </div>
  );
};
