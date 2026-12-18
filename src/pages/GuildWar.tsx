
import { useEffect, useState } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import type { GuildMatch } from '../lib/types';
import SectionTitle from '../components/SectionTitle';
import { Shield, Plus, CalendarDays, RefreshCw, Trash2, Edit } from 'lucide-react';

export default function GuildWar() {
  const [rows, setRows] = useState<GuildMatch[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [show, setShow] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [date, setDate] = useState('');
  const [matchNumber, setMatchNumber] = useState('1');
  const [mapName, setMapName] = useState('Bermuda');
  const [players, setPlayers] = useState('');
  const [placement, setPlacement] = useState('1');
  const [booyah, setBooyah] = useState(false);
  const [kills, setKills] = useState('0');
  const [points, setPoints] = useState('0');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const totalMatches = rows.length;
const totalPoints = rows.reduce((sum, m) => sum + (m.match_points || 0), 0);
const totalKills = rows.reduce((sum, m) => sum + (m.total_kills || 0), 0);
const totalBooyahs = rows.filter(m => m.booyah).length;
const averagePoints = totalMatches
  ? (totalPoints / totalMatches).toFixed(1)
  : '0';

  async function load() {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data: adminData, error: adminError } =
      await supabase.rpc('is_active_guild_admin');

    if (!adminError) setIsAdmin(adminData === true);

    const { data, error: loadError } = await supabase
      .from('guild_war_matches')
      .select('id,match_date,match_number,map_name,participating_players,placement,booyah,total_kills,match_points,created_at')
      .order('match_date', { ascending: false })
      .order('match_number', { ascending: true });

    if (loadError) setError(loadError.message);
    else setRows((data ?? []) as GuildMatch[]);

    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function resetForm() {
    setShow(false);
    setEditingId(null);
    setDate('');
    setMatchNumber('1');
    setMapName('Bermuda');
    setPlayers('');
    setPlacement('1');
    setBooyah(false);
    setKills('0');
    setPoints('0');
    setError('');
  }

  function editMatch(match: GuildMatch) {
    setEditingId(match.id);
    setDate(match.match_date);
    setMatchNumber(String(match.match_number));
    setMapName(match.map_name);
    setPlayers(match.participating_players.join(', '));
    setPlacement(String(match.placement));
    setBooyah(match.booyah);
    setKills(String(match.total_kills));
    setPoints(String(match.match_points));
    setShow(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !isAdmin) return;

    setError('');

    const record = {
      match_date: date,
      match_number: Number(matchNumber),
      map_name: mapName,
      participating_players: players.split(',').map(p => p.trim()).filter(Boolean),
      placement: Number(placement),
      booyah,
      total_kills: Number(kills),
      match_points: Number(points)
    };

    const { data: userData, error: userError } =
  await supabase.auth.getUser();

if (userError || !userData.user) {
  setError('Please login again.');
  return;
}

const result = editingId
  ? await supabase.from('guild_war_matches').update(record).eq('id', editingId)
  : await supabase.from('guild_war_matches').insert({
      ...record,
      submitted_by: userData.user.id
    });
    if (result.error) {
      setError(result.error.message);
    } else {
      resetForm();
      await load();
    }
  }

  async function deleteMatch(id: string) {
    if (!supabase || !isAdmin) return;
    if (!window.confirm('Delete this guild war match?')) return;

    const { error } = await supabase
      .from('guild_war_matches')
      .delete()
      .eq('id', id);

    if (error) setError(error.message);
    else await load();
  }

  return (
    <>
      <SectionTitle
        eyebrow="GUILD OPERATIONS / 02"
        title="Guild War Command"
        description="Track official guild war match records and performance."
      />
      <div className="data-panel">
  <div className="data-heading">
    <h2>Guild War Leaderboard</h2>
    <Shield size={20} />
  </div>

  <div className="stats-grid">
    <div className="stat-card">
      <span>Total Matches</span>
      <h2>{totalMatches}</h2>
    </div>

    <div className="stat-card">
      <span>Total Points</span>
      <h2>{totalPoints}</h2>
    </div>

    <div className="stat-card">
      <span>Total Kills</span>
      <h2>{totalKills}</h2>
    </div>

    <div className="stat-card">
      <span>Total Booyahs</span>
      <h2>{totalBooyahs}</h2>
    </div>

    <div className="stat-card">
      <span>Average Points</span>
      <h2>{averagePoints}</h2>
    </div>
  </div>
</div>

      <div className="toolbar">
        <div className="toolbar-note">
          <Shield size={17} /> GUILD WAR LOG
          <span>{rows.length} MATCHES</span>
        </div>

        {isAdmin && (
          <button className="btn-primary" onClick={() => {
            resetForm();
            setShow(true);
          }}>
            <Plus size={16} /> Add Match
          </button>
        )}
      </div>

      {show && isAdmin && (
        <form className="form-panel" onSubmit={submit}>
          <h3>{editingId ? 'Edit Match' : 'Add Guild War Match'}</h3>

          <div className="form-grid">
            <label>Match date
              <input required type="date" value={date}
                onChange={e => setDate(e.target.value)} />
            </label>

            <label>Match number
              <input required type="number" min="1" value={matchNumber}
                onChange={e => setMatchNumber(e.target.value)} />
            </label>

            <label>Map name
              <select value={mapName} onChange={e => setMapName(e.target.value)}>
                <option>Bermuda</option>
                <option>Purgatory</option>
                <option>Kalahari</option>
                <option>Alpine</option>
                <option>NexTerra</option>
              </select>
            </label>

            <label>Placement
              <input required type="number" min="1" value={placement}
                onChange={e => setPlacement(e.target.value)} />
            </label>

            <label>Total kills
              <input required type="number" min="0" value={kills}
                onChange={e => setKills(e.target.value)} />
            </label>

            <label>Match points
              <input required type="number" min="0" value={points}
                onChange={e => setPoints(e.target.value)} />
            </label>

            <label className="full-field">Participating players
              <textarea value={players}
                onChange={e => setPlayers(e.target.value)}
                placeholder="Player 1, Player 2, Player 3" />
            </label>

            <label className="full-field">
              <input type="checkbox" checked={booyah}
                onChange={e => setBooyah(e.target.checked)} />
              Booyah
            </label>
          </div>

          <button className="btn-primary" type="submit">
            {editingId ? 'Save Changes' : 'Save Match'}
          </button>

          <button type="button" className="icon-button" onClick={resetForm}>
            Cancel
          </button>
        </form>
      )}

      {error && <div className="error-note">{error}</div>}

      <div className="data-panel">
        <div className="data-heading">
          <h2>Guild War Match History</h2>
          <button className="icon-button" onClick={load}>
            <RefreshCw size={16} />
          </button>
        </div>

        {loading ? (
          <p className="empty">Loading matches...</p>
        ) : rows.length === 0 ? (
          <div className="empty">
            <Shield size={30} />
            <b>No guild war matches yet</b>
            <span>Official match records will appear here.</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>DATE</th>
                  <th>MATCH</th>
                  <th>MAP</th>
                  <th>PLAYERS</th>
                  <th>PLACE</th>
                  <th>BOOYAH</th>
                  <th>KILLS</th>
                  <th>POINTS</th>
                  {isAdmin && <th>ACTIONS</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map(match => (
                  <tr key={match.id}>
                    <td><CalendarDays size={14} /> {match.match_date}</td>
                    <td>{match.match_number}</td>
                    <td>{match.map_name}</td>
                    <td>{match.participating_players.join(', ') || '—'}</td>
                    <td>{match.placement}</td>
                    <td>{match.booyah ? 'YES' : 'NO'}</td>
                    <td>{match.total_kills}</td>
                    <td>{match.match_points}</td>
                    {isAdmin && (
                      <td>
                        <button className="icon-button" onClick={() => editMatch(match)}>
                          <Edit size={15} />
                        </button>
                        <button className="icon-button" onClick={() => deleteMatch(match.id)}>
                          <Trash2 size={15} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
