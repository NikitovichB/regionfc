import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronRight, Calendar, Users, Trophy, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountdownTimer } from "@/components/CountdownTimer";
import { MatchCard } from "@/components/MatchCard";
import { PlayerCard } from "@/components/PlayerCard";
import { getMatchday, getMatches, getPlayers, getNews } from "@/lib/api";
import { format, parseISO } from "date-fns";
import { uk } from "date-fns/locale";

export default function HomePage() {
  const [matchday, setMatchday] = useState(null);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [players, setPlayers] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [matchdayRes, matchesRes, playersRes, newsRes] = await Promise.all([
          getMatchday(),
          getMatches(),
          getPlayers(),
          getNews(),
        ]);
        setMatchday(matchdayRes.data);
        setUpcomingMatches(matchesRes.data.filter(m => m.status === "upcoming").slice(0, 3));
        setPlayers(playersRes.data.slice(0, 4));
        setNews(newsRes.data.slice(0, 3));
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatDate = (dateStr) => {
    try {
      return format(parseISO(dateStr), "d MMMM yyyy", { locale: uk });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=1920&auto=format&fit=crop"
            alt="Stadium"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="font-heading font-black text-6xl sm:text-7xl md:text-8xl lg:text-9xl uppercase tracking-tighter mb-4">
              <span className="text-primary">FC</span> Region
            </h1>
            <p className="text-xl md:text-2xl text-white/60 font-medium mb-12 max-w-2xl mx-auto">
              Разом до перемоги!
            </p>
          </motion.div>

          {/* Matchday Block */}
          {matchday && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <Link
                to={`/match/${matchday.id}`}
                className="block glass rounded-lg p-6 md:p-8 max-w-3xl mx-auto hover:bg-white/10 transition-colors"
                data-testid="matchday-block"
              >
                <p className="text-xs md:text-sm font-bold uppercase tracking-widest text-primary mb-4">
                  День Матчу
                </p>

                <div className="flex items-center justify-center gap-4 md:gap-8 mb-6">
                  <div className="text-center">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-primary rounded flex items-center justify-center mb-2">
                      <span className="font-heading font-black text-xl md:text-2xl text-white">FC</span>
                    </div>
                    <p className="font-heading font-bold uppercase text-sm md:text-base">
                      {matchday.is_home ? "FC Region" : matchday.opponent}
                    </p>
                  </div>
                  <span className="font-heading font-bold text-2xl md:text-3xl text-muted-foreground">VS</span>
                  <div className="text-center">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-muted rounded flex items-center justify-center mb-2">
                      <span className="font-heading font-bold text-sm text-muted-foreground">
                        {(matchday.is_home ? matchday.opponent : "FC Region").substring(0, 3).toUpperCase()}
                      </span>
                    </div>
                    <p className="font-heading font-bold uppercase text-sm md:text-base">
                      {matchday.is_home ? matchday.opponent : "FC Region"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-4 text-muted-foreground text-sm mb-6">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {formatDate(matchday.date)}
                  </span>
                  <span>{matchday.time}</span>
                  {matchday.venue && <span>{matchday.venue}</span>}
                </div>

                {matchday.status === "upcoming" && (
                  <CountdownTimer targetDate={matchday.date} targetTime={matchday.time} />
                )}

                {matchday.status === "live" && (
                  <div className="flex items-center justify-center gap-4">
                    <span className="font-heading font-black text-5xl text-white">
                      {matchday.is_home ? matchday.home_score : matchday.away_score}
                    </span>
                    <span className="font-heading text-3xl text-muted-foreground">:</span>
                    <span className="font-heading font-black text-5xl text-white">
                      {matchday.is_home ? matchday.away_score : matchday.home_score}
                    </span>
                  </div>
                )}
              </Link>
            </motion.div>
          )}

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
          >
            <div className="animate-bounce">
              <ChevronRight className="h-8 w-8 rotate-90 text-white/30" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Upcoming Matches */}
      <section className="py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="font-heading font-bold text-4xl md:text-5xl uppercase tracking-tight">
                Найближчі матчі
              </h2>
            </div>
            <Button asChild variant="ghost" className="hidden md:flex">
              <Link to="/matches" className="flex items-center gap-2">
                Усі матчі <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingMatches.map((match, index) => (
              <MatchCard key={match.id} match={match} index={index} />
            ))}
          </div>

          {upcomingMatches.length === 0 && !loading && (
            <div className="text-center py-12 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Немає запланованих матчів</p>
            </div>
          )}

          <div className="mt-8 text-center md:hidden">
            <Button asChild variant="outline">
              <Link to="/matches">Усі матчі</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Squad Preview */}
      <section className="py-20 md:py-32 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="font-heading font-bold text-4xl md:text-5xl uppercase tracking-tight">
                Наш склад
              </h2>
            </div>
            <Button asChild variant="ghost" className="hidden md:flex">
              <Link to="/squad" className="flex items-center gap-2">
                Весь склад <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {players.map((player, index) => (
              <PlayerCard key={player.id} player={player} index={index} />
            ))}
          </div>

          {players.length === 0 && !loading && (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Склад команди ще не додано</p>
            </div>
          )}

          <div className="mt-8 text-center md:hidden">
            <Button asChild variant="outline">
              <Link to="/squad">Весь склад</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* News Preview */}
      <section className="py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="font-heading font-bold text-4xl md:text-5xl uppercase tracking-tight">
                Новини
              </h2>
            </div>
            <Button asChild variant="ghost" className="hidden md:flex">
              <Link to="/news" className="flex items-center gap-2">
                Усі новини <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {news.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={`/news/${item.id}`}
                  className="group block relative aspect-[4/3] overflow-hidden bg-card"
                  data-testid={`news-preview-${item.id}`}
                >
                  {item.cover_image ? (
                    <img
                      src={item.cover_image.startsWith('/') ? `${process.env.REACT_APP_BACKEND_URL}${item.cover_image}` : item.cover_image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <Newspaper className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-xs text-muted-foreground mb-2">
                      {formatDate(item.created_at)}
                    </p>
                    <h3 className="font-heading font-bold text-lg uppercase group-hover:text-primary transition-colors line-clamp-2">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {news.length === 0 && !loading && (
            <div className="text-center py-12 text-muted-foreground">
              <Newspaper className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Новин поки немає</p>
            </div>
          )}

          <div className="mt-8 text-center md:hidden">
            <Button asChild variant="outline">
              <Link to="/news">Усі новини</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32 bg-primary">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-heading font-black text-4xl md:text-6xl uppercase tracking-tight text-white mb-6">
              Приєднуйся до команди
            </h2>
            <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
              Хочеш грати у футбол? Подай заявку та стань частиною нашої команди!
            </p>
            <Button
              asChild
              size="lg"
              className="bg-white text-primary hover:bg-white/90 font-heading font-bold uppercase tracking-wider"
            >
              <Link to="/join">Подати заявку</Link>
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
