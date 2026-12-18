
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import type { Tournament } from '../lib/types';
import SectionTitle from '../components/SectionTitle';
import {
  Trophy,
  Plus,
  CalendarDays,
  Users,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Save
} from 'lucide-react';

export default function Tournaments() {
  const [items, setItems] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [show, setShow] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [limit, setLimit] = useState('72');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('registration');

  async function load() {
    if (!supabase) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('tournaments')
      .select('id,name,status,start_date,registration_limit,description')
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setItems(data ?? []);
    }

    setLoading(false);
  }

  async function checkAdmin() {
    if (!supabase) return;

    const { data, error } = await supabase.rpc('is_active_guild_admin');

    if (!error) {
      setIsAdmin(data === true);
    }
  }

  useEffect(() => {
    checkAdmin();
    load();
  }, []);

  function resetForm() {
    setName('');
    setDate('');
    setLimit('72');
    setDescription('');
    setStatus('registration');
    setEditingId(null);
    setShow(false);
  }

  function editTournament(t: Tournament) {
    setEditingId(t.id);
    setName(t.name);
    setDate(t.start_date || '');
    setLimit(String(t.registration_limit ?? 72));
    setDescription(t.description || '');
    setStatus(t.status);
    setShow(true);
    setError('');
    setMessage('');
  }

  async function saveTournament(e: FormEvent) {
    e.preventDefault();

    if (!supabase || !isAdmin) return;

    setError('');
    setMessage('');

    const values = {
      name,
      start_date: date || null,
      registration_limit: Number(limit) || null,
      description: description || null,
      status
    };

    if (editingId) {
      const { error } = await supabase
        .from('tournaments')
        .update(values)
        .eq('id', editingId);

      if (error) {
        setError(error.message);
        return;
      }

      setMessage('Tournament updated successfully.');
    } else {
      const { error } = await supabase
        .from('tournaments')
        .insert(values);

      if (error) {
        setError(error.message);
        return;
      }

      setMessage('Tournament created successfully.');
    }

    resetForm();
    await load();
  }

  async function deleteTournament(id: string) {
    if (!supabase || !isAdmin) return;

    if (!window.confirm('Delete this tournament?')) return;

    setError('');
    setMessage('');

    const { error } = await supabase
      .from('tournaments')
      .delete()
      .eq('id', id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage('Tournament deleted successfully.');
    await load();
  }

  return (
    <>
      <SectionTitle
        eyebrow="COMPETITIVE OPERATIONS / 01"
        title="Tournament Centre"
        description="Manage registrations, stages, schedules and competitive results."
      />

      <div className="toolbar">
        <div className="toolbar-note">
          <Trophy size={17} /> ALL COMPETITIONS
          <span>{items.length} RECORDS</span>
        </div>

        {isAdmin && (
          <button
            className="btn-primary"
            onClick={() => {
              resetForm();
              setShow(true);
            }}
          >
            <Plus size={16} /> Create Tournament
          </button>
        )}
      </div>

      {show && isAdmin && (
        <form className="form-panel" onSubmit={saveTournament}>
          <div className="data-heading">
            <h3>{editingId ? 'Edit Tournament' : 'New Tournament'}</h3>
            <button type="button" className="icon-button" onClick={resetForm}>
              <X size={17} />
            </button>
          </div>

          <div className="form-grid">
            <label>
              Tournament name
              <input
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="CRUSAIDERZZ Championship"
              />
            </label>

            <label>
              Start date
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </label>

            <label>
              Registration limit
              <input
                type="number"
                min="1"
                value={limit}
                onChange={e => setLimit(e.target.value)}
              />
            </label>

            <label>
              Status
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
              >
                <option value="registration">Registration</option>
                <option value="live">Live</option>
                <option value="completed">Completed</option>
              </select>
            </label>

            <label>
              Description
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Tournament details..."
              />
            </label>
          </div>

          <div className="toolbar">
            <button className="btn-primary" type="submit">
              <Save size={16} />
              {editingId ? 'Update Tournament' : 'Save Tournament'}
            </button>

            <button type="button" className="icon-button" onClick={resetForm}>
              Cancel
            </button>
          </div>

          {!isConfigured && <small>Connect Supabase to save records.</small>}
        </form>
      )}

      {error && <div className="error-note">{error}</div>}
      {message && <div className="success-note">{message}</div>}

      <div className="data-panel">
        <div className="data-heading">
          <h2>Competition records</h2>
          <button className="icon-button" onClick={load}>
            <RefreshCw size={16} />
          </button>
        </div>

        {loading ? (
          <p className="empty">Loading tournaments...</p>
        ) : items.length === 0 ? (
          <div className="empty">
            <Trophy size={30} />
            <b>No tournaments published yet</b>
            <span>Create your first competition.</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>TOURNAMENT</th>
                  <th>DATE</th>
                  <th>TEAM LIMIT</th>
                  <th>STATUS</th>
                  {isAdmin && <th>ACTIONS</th>}
                </tr>
              </thead>

              <tbody>
                {items.map(t => (
                  <tr key={t.id}>
                    <td>
                      <b>{t.name}</b>
                      <small>
                        {t.description || 'Official CRUSAIDERZZ competition'}
                      </small>
                    </td>

                    <td>
                      <CalendarDays size={14} /> {t.start_date || 'TBA'}
                    </td>

                    <td>
                      <Users size={14} /> {t.registration_limit ?? '—'}
                    </td>

                    <td>
                      <span className="pill">{t.status}</span>
                    </td>

                    {isAdmin && (
                      <td>
                        <button
                          className="icon-button"
                          title="Edit"
                          onClick={() => editTournament(t)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="icon-button"
                          title="Delete"
                          onClick={() => deleteTournament(t.id)}
                        >
                          <Trash2 size={16} />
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
