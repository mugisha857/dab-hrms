const express = require('express');
const router = express.Router();
const { login, logout, getSession, forgotPassword, resetPassword } = require('../controllers/authController');
const { isAuthenticated } = require('../middleware/auth');

router.post('/login', login);
router.post('/logout', isAuthenticated, logout);
router.get('/session', getSession);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

module.exports = router;
