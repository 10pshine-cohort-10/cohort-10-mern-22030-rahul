const noteService = require('../services/noteService');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  res.json({ notes: await noteService.listNotes(req.userId) });
});

exports.get = asyncHandler(async (req, res) => {
  res.json({ note: await noteService.getNote(req.params.id, req.userId) });
});

exports.create = asyncHandler(async (req, res) => {
  const note = await noteService.createNote(req.userId, req.body || {});
  res.status(201).json({ note });
});

exports.update = asyncHandler(async (req, res) => {
  const note = await noteService.updateNote(req.params.id, req.userId, req.body || {});
  res.json({ note });
});

exports.remove = asyncHandler(async (req, res) => {
  await noteService.deleteNote(req.params.id, req.userId);
  res.status(204).end();
});