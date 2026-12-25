const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const MAX_EMAIL_LENGTH = 255;

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
}

async function signup({ name, email, password }) {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (cleanEmail.length > MAX_EMAIL_LENGTH) {
  throw new AppError(`Email must be at most ${MAX_EMAIL_LENGTH} characters`, 400);
}

  const existing = await userModel.findByEmail(cleanEmail);
  if (existing) {
    throw new AppError('Email already registered', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  let id;
  try {
    id = await userModel.create({ name: cleanName, email: cleanEmail, passwordHash });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new AppError('Email already registered', 409);
    }
    throw err;
  }

  logger.info({ userId: id }, 'User signed up');
  return { user: { id, name: cleanName, email: cleanEmail }, token: signToken(id) };
}

async function login({ email, password }) {
  const user = await userModel.findByEmail(email.trim().toLowerCase());
  const valid = user && (await bcrypt.compare(password, user.password_hash));
  if (!valid) {
    throw new AppError('Invalid email or password', 401);
  }

  logger.info({ userId: user.id }, 'User logged in');
  return {
    user: { id: user.id, name: user.name, email: user.email },
    token: signToken(user.id),
  };
}

async function getProfile(id) {
  const user = await userModel.findById(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
}

function validateJwtConfig() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not set');
  }
  // Galat JWT_EXPIRES_IN ho to yahan startup pe hi error aa jayega
  signToken(0);
}
module.exports = { signup, login, getProfile, validateJwtConfig };