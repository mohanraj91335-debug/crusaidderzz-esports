
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

type Member = {
  id: string;
  player_name: string;
  player_uid: string | null;
  role: string | null;
  status: string | null;
};

export function Members() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadMembers() {
      if (!supabase) {
        setError('Supabase is not configured.');
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('guild_members')
        .select('id, player_name, player_uid, role, status')
        .eq('status', 'active')
        .order('player_name');

      if (error) {
        setError(error.message);
      } else {
        setMembers(data ?? []);
      }

      setLoading(false);
    }

    loadMembers();
  }, []);

  return (
    <main className="min-h-screen bg-black p-5 text-white">
      <h1 className="mb-2 text-3xl font-bold text-cyan-400">
        CRUSAIDERZZ
      </h1>

      <p className="mb-6 text-gray-400">GUILD MEMBERS</p>

      <div className="mb-6 rounded-xl bg-gray-900 p-5">
        <p className="text-gray-400">Active Members</p>
        <h2 className="text-3xl font-bold text-cyan-400">
          {members.length}
        </h2>
      </div>

      {loading && <p>Loading members...</p>}

      {error && (
        <p className="text-red-400">{error}</p>
      )}

      {!loading && !error && members.length === 0 && (
        <p className="text-gray-400">No active members found.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {members.map(member => (
          <div
            key={member.id}
            className="rounded-xl border border-gray-700 bg-gray-900 p-5"
          >
            <h2 className="text-xl font-bold">
              {member.player_name}
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              UID: {member.player_uid || 'Not added'}
            </p>

            <p className="mt-1 text-sm text-cyan-400">
              {member.role || 'Member'}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
