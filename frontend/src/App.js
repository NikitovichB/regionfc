import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";

// Public Pages
import HomePage from "@/pages/HomePage";
import SquadPage from "@/pages/SquadPage";
import PlayerProfilePage from "@/pages/PlayerProfilePage";
import MatchesPage from "@/pages/MatchesPage";
import MatchDetailsPage from "@/pages/MatchDetailsPage";
import LeagueTablePage from "@/pages/LeagueTablePage";
import StatisticsPage from "@/pages/StatisticsPage";
import NewsPage from "@/pages/NewsPage";
import NewsDetailPage from "@/pages/NewsDetailPage";
import GalleryPage from "@/pages/GalleryPage";
import JoinTeamPage from "@/pages/JoinTeamPage";

// Admin Pages
import AdminLoginPage from "@/pages/admin/AdminLoginPage";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminPlayers from "@/pages/admin/AdminPlayers";
import AdminMatches from "@/pages/admin/AdminMatches";
import AdminLeague from "@/pages/admin/AdminLeague";
import AdminNews from "@/pages/admin/AdminNews";
import AdminGallery from "@/pages/admin/AdminGallery";
import AdminApplications from "@/pages/admin/AdminApplications";

// Layout
import PublicLayout from "@/layouts/PublicLayout";
import AdminLayout from "@/layouts/AdminLayout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/squad" element={<SquadPage />} />
          <Route path="/player/:id" element={<PlayerProfilePage />} />
          <Route path="/matches" element={<MatchesPage />} />
          <Route path="/match/:id" element={<MatchDetailsPage />} />
          <Route path="/league" element={<LeagueTablePage />} />
          <Route path="/statistics" element={<StatisticsPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/news/:id" element={<NewsDetailPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/join" element={<JoinTeamPage />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/players" element={<AdminPlayers />} />
          <Route path="/admin/matches" element={<AdminMatches />} />
          <Route path="/admin/league" element={<AdminLeague />} />
          <Route path="/admin/news" element={<AdminNews />} />
          <Route path="/admin/gallery" element={<AdminGallery />} />
          <Route path="/admin/applications" element={<AdminApplications />} />
        </Route>
      </Routes>
      <Toaster position="top-right" />
    </BrowserRouter>
  );
}

export default App;
