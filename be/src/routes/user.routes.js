const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, isAdmin } = require('../middlewares/auth');
const { validateCreateUser, validateUpdateUser, validateChangePassword } = require('../validators/userValidator');

router.get('/', verifyToken, isAdmin, userController.getAllUsers);

router.get('/:id', verifyToken, userController.getUserById);

router.post('/', verifyToken, isAdmin, validateCreateUser, userController.createUser);

router.put('/:id', verifyToken, validateUpdateUser, userController.updateUser);

router.delete('/:id', verifyToken, isAdmin, userController.deleteUser);

router.put('/:id/block', verifyToken, isAdmin, userController.toggleUserStatus);

router.put('/:id/password', verifyToken, validateChangePassword, userController.changePassword);

module.exports = router;