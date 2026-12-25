const { pool } = require('../config/db');

async function findAllByUser(userId) {
  const [rows] = await pool.execute(
    'SELECT id, title, content, created_at, updated_at FROM notes WHERE user_id = ? ORDER BY updated_at DESC',
    [userId]
  );
  return rows;
}

async function findById(id, userId) {
  const [rows] = await pool.execute(
    'SELECT id, title, content, created_at, updated_at FROM notes WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return rows[0] || null;
}

async function create({ userId, title, content }) {
  const [result] = await pool.execute(
    'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)',
    [userId, title, content]
  );
  return result.insertId;
}

async function update(id, userId, { title, content }) {
  const [result] = await pool.execute(
    'UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?',
    [title, content, id, userId]
  );
  return result.affectedRows > 0;
}

async function remove(id, userId) {
  const [result] = await pool.execute(
    'DELETE FROM notes WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return result.affectedRows > 0;
}

module.exports = { findAllByUser, findById, create, update, remove };