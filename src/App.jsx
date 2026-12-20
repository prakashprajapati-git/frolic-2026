import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Events from './pages/Events';
import Schedule from './pages/Schedule';
import Leaderboard from './pages/Leaderboard';
import Teams from './pages/Teams';
import Gallery from './pages/Gallery';
import Live from './pages/Live';
import CampusFeed from './pages/CampusFeed';
import FAQ from './pages/FAQ';
import Admin from './pages/Admin';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/live" element={<Live />} />
          <Route path="/feed" element={<CampusFeed />} />
          <Route path="/campus-feed" element={<Navigate to="/feed" replace />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/faq" element={<FAQ />} />
        </Route>

        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/login" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}