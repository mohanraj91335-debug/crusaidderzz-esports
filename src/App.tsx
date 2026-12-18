
import { Routes, Route } from 'react-router-dom';

import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Tournaments from './pages/Tournaments';
import GuildWar from './pages/GuildWar';
import { Members } from './pages/Members';
import Login from './pages/Login';
import Admin from './pages/admin';
import MemberDashboard from './pages/MemberDashboard';
import { Matches, Announcements, About } from './pages/Generic';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="tournaments" element={<Tournaments />} />
        <Route path="guild-war" element={<GuildWar />} />
        <Route path="members" element={<Members />} />
        <Route path="matches" element={<Matches />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="about" element={<About />} />
        <Route path="login" element={<Login />} />

        <Route
          path="admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <Admin />
            </ProtectedRoute>
          }
        />

        <Route
          path="member"
          element={
            <ProtectedRoute allowedRole="member">
              <MemberDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}
