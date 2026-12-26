import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ApiError } from '../services/api';
import { deleteNote, getNotes } from '../services/notesApi';
import type { Note } from '../services/notesApi';

export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingIds, setDeletingIds] = useState<number[]>([]);
  const latestToken = useRef(token);

  useEffect(() => {
    latestToken.current = token;
  }, [token]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    getNotes(token)
      .then((data) => {
        if (!cancelled) setNotes(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) logout();
        else setError(err instanceof Error ? err.message : 'Could not load notes');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  const handleDelete = async (id: number) => {
    if (!token || !window.confirm('Delete this note?')) return;
    setDeletingIds((ids) => [...ids, id]);
    setError('');
    try {
      await deleteNote(token, id);
      setNotes((current) => current.filter((note) => note.id !== id));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        if (latestToken.current === token) logout();
      } else {
        setError(err instanceof Error ? err.message : 'Could not delete note');
      }
    } finally {
      setDeletingIds((ids) => ids.filter((x) => x !== id));
    }
  };

  return (
    <main style={{ maxWidth: 700, margin: '0 auto', padding: 24 }}>
      <h1>Dashboard</h1>
      <p>Welcome, {user?.name}</p>
      <p>
        <Link to="/notes/new">+ New note</Link>{' '}
        <button type="button" onClick={logout}>
          Log out
        </button>
      </p>

      {error && <p role="alert">{error}</p>}
      {loading && <p>Loading notes...</p>}
      {!loading && !error && notes.length === 0 && <p>No notes yet.</p>}

      <ul>
        {notes.map((note) => (
          <li key={note.id}>
            <Link to={`/notes/${note.id}`}>{note.title}</Link>{' '}
            <small>{new Date(note.updated_at).toLocaleDateString()}</small>{' '}
            <button
              type="button"
              disabled={deletingIds.includes(note.id)}
              onClick={() => handleDelete(note.id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}