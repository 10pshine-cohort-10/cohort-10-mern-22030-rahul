const authService = require('../services/authService');
const AppError = require('../utils/AppError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 255;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72; // bcrypt 72 bytes ke baad ka hissa ignore karta hai

const isNonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;

function validateEmail(rawEmail) {
  const email = rawEmail.trim();
  // length pehle check hoti hai, regex baad mein
  if (email.length > MAX_EMAIL_LENGTH) {
    throw new AppError(`Email must be at most ${MAX_EMAIL_LENGTH} characters`, 400);
  }
  if (!EMAIL_RE.test(email)) {
    throw new AppError('Invalid email address', 400);
  }
}

function validatePassword(password) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new AppError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`, 400);
  }
  if (Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) {
    throw new AppError(`Password must be at most ${MAX_PASSWORD_BYTES} bytes`, 400);
  }
}

async function signup(req, res) {
  const { name, email, password } = req.body || {};
  if (!isNonEmpty(name) || !isNonEmpty(email) || !isNonEmpty(password)) {
    throw new AppError('Name, email and password are required', 400);
  }
  if (name.trim().length > MAX_NAME_LENGTH) {
    throw new AppError(`Name must be at most ${MAX_NAME_LENGTH} characters`, 400);
  }
  validateEmail(email);
  validatePassword(password);

  const result = await authService.signup({ name, email, password });
  res.status(201).json(result);
}

async function login(req, res) {
  const { email, password } = req.body || {};
  if (!isNonEmpty(email) || !isNonEmpty(password)) {
    throw new AppError('Email and password are required', 400);
  }
  if (
    email.trim().length > MAX_EMAIL_LENGTH ||
    Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES
  ) {
    throw new AppError('Invalid email or password', 401);
  }

  const result = await authService.login({ email, password });
  res.json(result);
}

async function me(req, res) {
  const user = await authService.getProfile(req.userId);
  res.json({ user });
}

module.exports = { signup, login, me };