const authService = require('../services/authService');
const AppError = require('../utils/AppError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isNonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;

async function signup(req, res) {
  const { name, email, password } = req.body || {};
  if (!isNonEmpty(name) || !isNonEmpty(email) || !isNonEmpty(password)) {
    throw new AppError('Name, email and password are required', 400);
  }
  if (!EMAIL_RE.test(email.trim())) {
    throw new AppError('Invalid email address', 400);
  }
  if (password.length < 8) {
    throw new AppError('Password must be at least 8 characters', 400);
  }

  const result = await authService.signup({ name, email, password });
  res.status(201).json(result);
}

async function login(req, res) {
  const { email, password } = req.body || {};
  if (!isNonEmpty(email) || !isNonEmpty(password)) {
    throw new AppError('Email and password are required', 400);
  }

  const result = await authService.login({ email, password });
  res.json(result);
}

async function me(req, res) {
  const user = await authService.getProfile(req.userId);
  res.json({ user });
}

module.exports = { signup, login, me };