const express = require('express');
const authController = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');

const asyncHandler = require('../utils/asyncHandler');

router.post('/signup', asyncHandler(authController.signup));
router.post('/login', asyncHandler(authController.login));
router.get('/me', authenticate, asyncHandler(authController.me));
const router = express.Router();

router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.get('/me', authenticate, authController.me);

module.exports = router;