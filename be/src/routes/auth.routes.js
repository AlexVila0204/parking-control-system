const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken, isAdmin } = require('../middlewares/auth');
const { validateLogin, validateRegister } = require('../validators/authValidator');

router.post('/login', validateLogin, authController.login);

router.post('/register', verifyToken, isAdmin, validateRegister, authController.register);

router.get('/me', verifyToken, authController.getCurrentUser);

router.post('/logout', verifyToken, authController.logout);

module.exports = router;