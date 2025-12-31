const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const userValidator = require('../validators/user.validator');
const authenticate = require('../middleware/authenticate').authenticate;
const upload = require('../middleware/multermw').upload;

router.post('/create',userValidator.validateCreateUser, userController.createUser);
router.post('/login', userValidator.validateLogin, userController.login);
router.get('/user', authenticate, userController.getUser);
router.get('/picture', authenticate, userController.getPicture);
router.patch('/change/name', authenticate, userValidator.validateChangeName, userController.changeName);
router.patch('/change/password', authenticate, userValidator.validateChangePassword, userController.changePassword);
router.patch('/change/picture', authenticate, upload.single('picture'), userController.updatePicture);
router.delete('/removepicture',authenticate, userController.deletePicture);
router.delete('/remove', authenticate, userController.deleteUser);

module.exports = router;
