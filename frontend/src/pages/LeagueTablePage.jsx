import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getLeague } from "@/lib/api";
import { cn } from "@/lib/utils";

export default function LeagueTablePage() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeague = async () => {
      try {
        const res = await getLeague();
        setTeams(res.data);
      } catch (error) {
        console.error("Error fetching league:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeague();
  }, []);

  return (
    <div className="min-h-screen pt-24 pb-20" data-testid="league-page">
      {/* Header */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="font-heading font-black text-5xl md:text-7xl uppercase tracking-tighter mb-4">
              Турнірна <span className="text-primary">таблиця</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Поточні позиції команд у чемпіонаті
            </p>
          </motion.div>
        </div>
      </section>

      {/* Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : teams.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-white/10 overflow-hidden"
          >
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="w-12 text-center font-heading font-bold uppercase">#</TableHead>
                    <TableHead className="font-heading font-bold uppercase">Команда</TableHead>
                    <TableHead className="text-center font-heading font-bold uppercase">М</TableHead>
                    <TableHead className="text-center font-heading font-bold uppercase hidden sm:table-cell">В</TableHead>
                    <TableHead className="text-center font-heading font-bold uppercase hidden sm:table-cell">Н</TableHead>
                    <TableHead className="text-center font-heading font-bold uppercase hidden sm:table-cell">П</TableHead>
                    <TableHead className="text-center font-heading font-bold uppercase hidden md:table-cell">ГЗ</TableHead>
                    <TableHead className="text-center font-heading font-bold uppercase hidden md:table-cell">ГП</TableHead>
                    <TableHead className="text-center font-heading font-bold uppercase">РМ</TableHead>
                    <TableHead className="text-center font-heading font-bold uppercase">О</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teams.map((team, index) => {
                    const isOurTeam = team.name === "FC Region" || team.name.toLowerCase().includes("region");
                    const goalDiff = team.goals_for - team.goals_against;
                    
                    return (
                      <TableRow
                        key={team.id}
                        className={cn(
                          "border-white/10 transition-colors",
                          isOurTeam && "bg-primary/10 hover:bg-primary/20"
                        )}
                      >
                        <TableCell className="text-center font-bold">
                          {team.position <= 3 && (
                            <span className={cn(
                              "inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold",
                              team.position === 1 && "bg-yellow-500/20 text-yellow-400",
                              team.position === 2 && "bg-gray-400/20 text-gray-300",
                              team.position === 3 && "bg-orange-500/20 text-orange-400"
                            )}>
                              {team.position}
                            </span>
                          )}
                          {team.position > 3 && team.position}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "w-8 h-8 rounded flex items-center justify-center flex-shrink-0",
                              isOurTeam ? "bg-primary" : "bg-muted"
                            )}>
                              <span className="font-heading font-bold text-xs text-white">
                                {team.name.substring(0, 3).toUpperCase()}
                              </span>
                            </div>
                            <span className={cn("font-bold", isOurTeam && "text-primary")}>
                              {team.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">{team.matches_played}</TableCell>
                        <TableCell className="text-center hidden sm:table-cell text-green-400">{team.wins}</TableCell>
                        <TableCell className="text-center hidden sm:table-cell text-yellow-400">{team.draws}</TableCell>
                        <TableCell className="text-center hidden sm:table-cell text-red-400">{team.losses}</TableCell>
                        <TableCell className="text-center hidden md:table-cell">{team.goals_for}</TableCell>
                        <TableCell className="text-center hidden md:table-cell">{team.goals_against}</TableCell>
                        <TableCell className={cn(
                          "text-center font-bold",
                          goalDiff > 0 && "text-green-400",
                          goalDiff < 0 && "text-red-400"
                        )}>
                          {goalDiff > 0 ? `+${goalDiff}` : goalDiff}
                        </TableCell>
                        <TableCell className="text-center font-heading font-black text-lg">{team.points}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Legend */}
            <div className="p-4 border-t border-white/10 text-sm text-muted-foreground">
              <p className="flex flex-wrap gap-x-6 gap-y-2">
                <span>М - матчі</span>
                <span>В - виграші</span>
                <span>Н - нічиї</span>
                <span>П - програші</span>
                <span>ГЗ - голи забиті</span>
                <span>ГП - голи пропущені</span>
                <span>РМ - різниця м'ячів</span>
                <span>О - очки</span>
              </p>
            </div>
          </motion.div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <Trophy className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <p className="text-xl">Турнірна таблиця ще не заповнена</p>
          </div>
        )}
      </section>
    </div>
  );
}
