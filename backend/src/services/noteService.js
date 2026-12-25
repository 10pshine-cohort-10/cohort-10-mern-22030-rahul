const noteModel = require('../models/noteModel');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

function validate({ title, content = '' }) {
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 255) {
    throw new AppError('Title is required (max 255 characters)', 400);
  }
  if (typeof content !== 'string') {
    throw new AppError('Content must be a string', 400);
  }
  return { title: title.trim(), content };
}

const listNotes = (userId) => noteModel.findAllByUser(userId);

async function getNote(id, userId) {
  const note = await noteModel.findById(id, userId);
  if (!note) throw new AppError('Note not found', 404);
  return note;
}

async function createNote(userId, data) {
  const id = await noteModel.create({ userId, ...validate(data) });
  logger.info({ userId, noteId: id }, 'Note created');
  return getNote(id, userId);
}

async function updateNote(id, userId, data) {
  const updated = await noteModel.update(id, userId, validate(data));
  if (!updated) throw new AppError('Note not found', 404);
  logger.info({ userId, noteId: id }, 'Note updated');
  return getNote(id, userId);
}

async function deleteNote(id, userId) {
  const removed = await noteModel.remove(id, userId);
  if (!removed) throw new AppError('Note not found', 404);
  logger.info({ userId, noteId: id }, 'Note deleted');
}

module.exports = { listNotes, getNote, createNote, updateNote, deleteNote };