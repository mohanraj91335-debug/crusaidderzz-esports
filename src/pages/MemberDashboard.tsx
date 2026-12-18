
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  User, CalendarCheck, Trophy, History,
  LogOut, LayoutDashboard
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function MemberDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    async function loadProfile() {
      if (!supabase) return;

      const { data: auth } = await supabase.auth.getUser();

      if (!auth.user) {
        nav('/login');
        return;
      }

      const { data } = await supabase
        .from('guild_members')
        .select('player_name, ign, phone, role, status')
        .eq('user_id', auth.user.id)
        .maybeSingle();

      setProfile(data);
      setLoading(false);
    }

    loadProfile();
  }, [nav]);

  async function logout() {
    if (supabase) await supabase.auth.signOut();
    nav('/login');
  }

  if (loading) {
    return <div className="min-h-screen bg-black p-10 text-white">Loading...</div>;
  }

  const items = [
    { name: 'My Profile', icon: User },
    { name: 'My Attendance', icon: CalendarCheck },
    { name: 'My Performance', icon: Trophy },
    { name: 'Match History', icon: History }
  ];

  return (
    <div className="min-h-screen bg-[#080810] text-white">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-purple-900/40 bg-[#10101c] p-6 md:block">
        <h1 className="text-xl font-black text-purple-400">CRUSAIDERZZ</h1>
        <p className="mt-1 text-xs text-gray-500">MEMBER PANEL</p>

        <div className="mt-10 space-y-3">
          {items.map(item => (
            <div key={item.name} className="flex items-center gap-3 rounded-lg bg-purple-900/20 p-3 text-gray-200">
              <item.icon size={18} />
              {item.name}
            </div>
          ))}
        </div>

        <button onClick={logout} className="absolute bottom-8 flex items-center gap-2 text-red-400">
          <LogOut size={18} /> Logout
        </button>
      </aside>

      <main className="p-6 md:ml-64 md:p-10">
        <div className="flex items-center gap-3">
          <LayoutDashboard className="text-purple-400" />
          <h2 className="text-2xl font-bold">Member Dashboard</h2>
        </div>

        <div className="mt-8 rounded-2xl border border-purple-800/40 bg-[#141421] p-6">
          <p className="text-sm text-gray-400">Welcome back</p>
          <h3 className="mt-2 text-3xl font-bold text-purple-400">
            {profile?.player_name || 'Member'}
          </h3>
          <p className="mt-2 text-gray-400">
            Your CRUSAIDERZZ member account
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-purple-900/40 bg-[#141421] p-5">
            <p className="text-gray-400">In-game Name</p>
            <h3 className="mt-2 text-lg font-bold">{profile?.ign || 'Not added'}</h3>
          </div>

          <div className="rounded-xl border border-purple-900/40 bg-[#141421] p-5">
            <p className="text-gray-400">Account Status</p>
            <h3 className="mt-2 text-lg font-bold text-green-400">
              {profile?.status || 'Unknown'}
            </h3>
          </div>
        </div>
      </main>
    </div>
  );
}
