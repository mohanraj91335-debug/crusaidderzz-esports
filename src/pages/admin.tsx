
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

type Member = {
  id: string;
  player_name: string;
  player_uid: string | null;
  role: string | null;
  status: string | null;
};

export default function Admin() {
  const [members, setMembers] = useState<Member[]>([]);
  const [name, setName] = useState('');
  const [uid, setUid] = useState('');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadMembers() {
    if (!supabase) {
      setMessage('Supabase is not configured.');
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('guild_members')
      .select('id, player_name, player_uid, role, status')
      .order('player_name');

    if (error) {
      setMessage(error.message);
    } else {
      setMembers(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadMembers();
  }, []);

  async function savePlayer(e: React.FormEvent) {
    e.preventDefault();

    if (!supabase || !name.trim()) return;

    setSaving(true);
    setMessage('');

    const values = {
      player_name: name.trim(),
      player_uid: uid.trim() || null
    };

    const { error } = editingId
      ? await supabase
          .from('guild_members')
          .update(values)
          .eq('id', editingId)
      : await supabase
          .from('guild_members')
          .insert({
            ...values,
            role: 'member',
            status: 'active'
          });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(editingId ? 'Player updated successfully!' : 'Player added successfully!');
      setName('');
      setUid('');
      setEditingId(null);
      await loadMembers();
    }

    setSaving(false);
  }

  function editPlayer(member: Member) {
    setEditingId(member.id);
    setName(member.player_name);
    setUid(member.player_uid ?? '');
    setMessage('');
  }

  async function removePlayer(id: string) {
    if (!supabase) return;

    const confirmed = window.confirm(
      'Are you sure you want to remove this player?'
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from('guild_members')
      .delete()
      .eq('id', id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage('Player removed successfully!');
      await loadMembers();
    }
  }

async function updateStatus(id: string, status: string) {
    console.log('UPDATE STATUS FUNCTION CALLED', id, status);
  if (!supabase) return;

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError) {
    setMessage(sessionError.message);
    return;
  }

  console.log('Logged in user ID:', sessionData.session?.user.id);

  const { data: adminCheck, error: adminError } =
    await supabase.rpc('is_active_guild_admin');
    const { data: oldAdminCheck, error: oldAdminError } =
  await supabase.rpc('is_admin');

console.log('OLD ADMIN CHECK:', oldAdminCheck, oldAdminError);

  console.log('Admin check:', adminCheck, adminError);

  setMessage('Updating status...');

  const { error } = await supabase
    .from('guild_members')
    .update({ status })
    .eq('id', id);

  if (error) {
    console.log('FULL SUPABASE ERROR:', error);
    console.log('ERROR CODE:', error.code);
    console.log('ERROR DETAILS:', error.details);
    console.log('ERROR HINT:', error.hint);

    setMessage('Update failed: ' + error.message);
    return;
  }

  setMembers(previous =>
    previous.map(member =>
      member.id === id
        ? { ...member, status }
        : member
    )
  );

  setMessage('Status updated successfully!');
}
  const filteredMembers = members.filter(member =>
    member.player_name.toLowerCase().includes(search.toLowerCase()) ||
    (member.player_uid ?? '').includes(search)
  );

  return (
    <main className="min-h-screen bg-black p-5 text-white">

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-cyan-400">
          CRUSAIDERZZ
        </h1>
        <p className="text-gray-400">ADMIN DASHBOARD</p>
      </header>

      <section className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3">

        <div className="rounded-xl bg-gray-900 p-5">
          <p className="text-gray-400">Total Members</p>
          <h2 className="text-3xl font-bold">{members.length}</h2>
        </div>

        <div className="rounded-xl bg-gray-900 p-5">
          <p className="text-gray-400">Active Members</p>
          <h2 className="text-3xl font-bold text-green-400">
            {members.filter(m => m.status === 'active').length}
          </h2>
        </div>

        <div className="rounded-xl bg-gray-900 p-5">
          <p className="text-gray-400">Suspended Members</p>
          <h2 className="text-3xl font-bold text-red-400">
            {members.filter(m => m.status === 'suspended').length}
          </h2>
        </div>

      </section>

      <section className="mb-6 rounded-xl bg-gray-900 p-5">

        <h2 className="mb-4 text-xl font-bold">
          {editingId ? 'Edit Player' : 'Add New Player'}
        </h2>

        <form onSubmit={savePlayer} className="space-y-3">

          <input
            className="w-full rounded-lg bg-gray-800 p-3 text-white"
            placeholder="Player Name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />

          <input
            className="w-full rounded-lg bg-gray-800 p-3 text-white"
            placeholder="Free Fire UID"
            value={uid}
            onChange={e => setUid(e.target.value)}
          />

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-cyan-500 px-6 py-3 font-bold text-black"
          >
            {saving ? 'Saving...' : editingId ? 'Update Player' : 'Add Player'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setName('');
                setUid('');
              }}
              className="ml-3 rounded-lg bg-gray-700 px-5 py-3"
            >
              Cancel
            </button>
          )}

        </form>

        {message && (
          <p className="mt-4 break-words text-cyan-300">{message}</p>
        )}

      </section>

      <section className="rounded-xl bg-gray-900 p-5">

        <h2 className="mb-4 text-xl font-bold">
          Guild Members ({filteredMembers.length})
        </h2>

        <input
          className="mb-5 w-full rounded-lg bg-gray-800 p-3 text-white"
          placeholder="Search player name or UID..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {loading && <p>Loading members...</p>}

        {!loading && filteredMembers.length === 0 && (
          <p className="text-gray-400">No players found.</p>
        )}

        {filteredMembers.map(member => (

          <div
            key={member.id}
            className="mb-4 rounded-xl border border-gray-700 p-4"
          >

            <h3 className="text-lg font-bold">
              {member.player_name}
            </h3>

            <p className="mb-3 text-sm text-gray-400">
              UID: {member.player_uid || 'Not added'} |
              Role: {member.role}
            </p>

            <div className="flex flex-wrap gap-2">

              <button
                onClick={() => editPlayer(member)}
                className="rounded-lg bg-blue-600 px-4 py-2"
              >
                Edit
              </button>

              <select
  value={member.status ?? 'active'}
  onChange={e => updateStatus(member.id, e.target.value)}
  className="rounded-lg bg-gray-800 p-2 text-white"
>

                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="removed">Removed</option>
              </select>

              <button
                onClick={() => removePlayer(member.id)}
                className="rounded-lg bg-red-600 px-4 py-2"
              >
                Remove
              </button>

            </div>

          </div>

        ))}

      </section>

    </main>
  );
}
