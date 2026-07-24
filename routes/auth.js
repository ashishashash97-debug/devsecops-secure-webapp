const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,
    message: 'Too many login attempts. Please try again after 15 minutes.'
});
const registerValidation = [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Enter a valid email'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters')
];

const loginValidation = [
    body('email').isEmail().withMessage('Enter a valid email'),
    body('password').notEmpty().withMessage('Password is required')
];
// Register
router.get('/register', authController.showRegister);
router.post('/register', registerValidation, authController.registerUser);

// Login
router.get('/login', authController.showLogin);
router.post('/login', loginLimiter, loginValidation, authController.loginUser);

// Dashboard
router.get('/dashboard', authController.dashboard);

// Logout
router.get('/logout', authController.logout);

module.exports = router;
