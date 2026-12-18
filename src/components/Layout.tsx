
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Swords, Trophy, Shield, Users, LayoutDashboard,
  Megaphone, Menu, X, LogIn, LogOut, History, Info
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/tournaments', label: 'Tournaments', icon: Trophy },
  { to: '/guild-war', label: 'Guild War', icon: Shield },
  { to: '/members', label: 'Guild Members', icon: Users },
  { to: '/matches', label: 'Match History', icon: History },
  { to: '/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/about', label: 'About', icon: Info }
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setEmail(session?.user?.email ?? null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function logout() {
    if (!supabase) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setEmail(null);
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'show' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Swords size={24} /></div>
          <div><b>CRUSAIDERZZ</b><small>ESPORTS</small></div>
          <button className="mobile-close" onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>

        <div className="guild-level">
          <span className="pulse" /> GUILD LEVEL 7
          <span className="level-tag">ACTIVE</span>
        </div>

        <nav>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              end={to === '/'}
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="tagline">
            COMPETE.<br />
            DOMINATE.<br />
            <em>CONQUER.</em>
          </div>

          <div className="side-user">
            {email ? (
              <>
                <span className="avatar">{email[0].toUpperCase()}</span>
                <span className="user-email">{email}</span>
                <button title="Sign out" onClick={logout}>
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <NavLink to="/login" className="nav-link">
                <LogIn size={17} /> Member Login
              </NavLink>
            )}
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(true)}>
            <Menu />
          </button>
          <div className="breadcrumb">
            CRUSAIDERZZ <span>/</span> COMMAND CENTRE
          </div>
          <div className="top-right">
            <span className="live-dot" /> SYSTEM ONLINE
            <span className="top-divider" />
            <span className="top-label">FREE FIRE MAX</span>
          </div>
        </header>

        <div className="content"><Outlet /></div>

        <footer>
          © {new Date().getFullYear()} CRUSAIDERZZ ESPORTS
          <span>BUILT TO COMPETE</span>
        </footer>
      </main>
    </div>
  );
}
