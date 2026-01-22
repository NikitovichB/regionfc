import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MatchCard } from "@/components/MatchCard";
import { getMatches } from "@/lib/api";

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await getMatches();
        setMatches(res.data);
      } catch (error) {
        console.error("Error fetching matches:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  const upcomingMatches = matches.filter(m => m.status === "upcoming" || m.status === "live");
  const finishedMatches = matches.filter(m => m.status === "finished");

  return (
    <div className="min-h-screen pt-24 pb-20" data-testid="matches-page">
      {/* Header */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="font-heading font-black text-5xl md:text-7xl uppercase tracking-tighter mb-4">
              <span className="text-primary">Матчі</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Усі ігри команди FC Region
            </p>
          </motion.div>
        </div>
      </section>

      {/* Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : (
          <Tabs defaultValue="upcoming" className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-2 mb-8">
              <TabsTrigger value="upcoming" className="font-heading font-bold uppercase" data-testid="upcoming-tab">
                Заплановані ({upcomingMatches.length})
              </TabsTrigger>
              <TabsTrigger value="finished" className="font-heading font-bold uppercase" data-testid="finished-tab">
                Завершені ({finishedMatches.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming">
              {upcomingMatches.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {upcomingMatches.map((match, index) => (
                    <MatchCard key={match.id} match={match} index={index} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 text-muted-foreground">
                  <Calendar className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p className="text-xl">Немає запланованих матчів</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="finished">
              {finishedMatches.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {finishedMatches.map((match, index) => (
                    <MatchCard key={match.id} match={match} index={index} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 text-muted-foreground">
                  <Calendar className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p className="text-xl">Немає завершених матчів</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </section>
    </div>
  );
}
