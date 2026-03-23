import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { TeamDashboard } from './pages/TeamDashboard';
import { TeamSettings } from './pages/TeamSettings';
import { MatchScreen } from './pages/MatchScreen';
import { MatchSummary } from './pages/MatchSummary';
import { StatsPage } from './pages/StatsPage';
import { PricingPage } from './pages/PricingPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/team/:teamId" element={<TeamDashboard />} />
        <Route path="/team/:teamId/settings" element={<TeamSettings />} />
        <Route path="/team/:teamId/stats" element={<StatsPage />} />
        <Route path="/match/:matchId" element={<MatchScreen />} />
        <Route path="/match/:matchId/summary" element={<MatchSummary />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
