import { apiRequest } from './api';

export interface Note {
  id: number;
  title: string;
  content: string | null;
  created_at: string;
  updated_at: string;
}

export interface NoteInput {
  title: string;
  content: string;
}

export const getNotes = (token: string) =>
  apiRequest<{ notes: Note[] }>('/notes', { token }).then((data) => data.notes);

export const getNote = (token: string, id: number) =>
  apiRequest<{ note: Note }>(`/notes/${id}`, { token }).then((data) => data.note);

export const createNote = (token: string, input: NoteInput) =>
  apiRequest<{ note: Note }>('/notes', { method: 'POST', body: input, token }).then((data) => data.note);

export const updateNote = (token: string, id: number, input: NoteInput) =>
  apiRequest<{ note: Note }>(`/notes/${id}`, { method: 'PUT', body: input, token }).then((data) => data.note);

export const deleteNote = (token: string, id: number) =>
  apiRequest<null>(`/notes/${id}`, { method: 'DELETE', token });