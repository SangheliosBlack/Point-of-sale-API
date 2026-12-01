import validarCampos from '../middlewares/validar-campos.js';
import { AuthController }  from '../controllers/index.js';
import { check } from 'express-validator';
import MENSAJES_ERRORES  from '../utils/messages_errors.js';
import Router from 'express';
import validateName from '../middlewares/validate_name.js';
import validatePassword from '../middlewares/validate-password.js';
import checkPermissions from '../middlewares/checkPermissions.js';
import apiLimiter  from '../middlewares/apiLimiter.js';
import RateLimitConfig from '../constants/rateLimitConfig.js';
import emailLoginLimiter from '../middlewares/emailLoginlimiter.js';
import validateSchema from '../middlewares/validate-schema.js';
import { avatarUpload } from '../config/multer.js';
import validator from '../validators/user/index.js';
const router = Router();

import passport from 'passport';

router.post('/createUser',[
    check('name').trim().not().isEmpty().withMessage(MENSAJES_ERRORES.NOMBRE_OBLIGATORIO).custom(validateName),
    check('phone').isLength({ min: 10, max: 10 }).withMessage(MENSAJES_ERRORES.NUMERO_CELULAR_INVALIDO),
    check('password').trim().isLength({ min: 6, max: 16 }).withMessage(MENSAJES_ERRORES.CONTRASENA_MINIMO_CARACTERES).custom(validatePassword),
    check('email').trim().isEmail().withMessage(MENSAJES_ERRORES.CORREO_NO_VALIDO),
    validarCampos
],AuthController.crearUsuario);

router.post('/login',
    apiLimiter(RateLimitConfig.login),
    emailLoginLimiter,
    (req, _res, next) => {
        req.body.identifier = req.body.identifier || req.body.email;
        next();
    },[
    check('password',MENSAJES_ERRORES.CONTRASENA_NO_COINCIDE).not().isEmpty(),
    check('identifier').trim().notEmpty().withMessage('El correo electrónico o número telefónico es obligatorio')
        .custom((identifier) => {
            const value = identifier.trim();
            const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
            const isPhone = /^\d{10}$/.test(value);
            if (!isEmail && !isPhone) {
                throw new Error('Ingrese un correo electrónico o un número telefónico válido');
            }
            return true;
        }),
    validarCampos
],AuthController.login);

router.post('/refreshToken',apiLimiter(RateLimitConfig.refresh),AuthController.refreshToken);

router.post('/logout',AuthController.logout);

router.use(passport.authenticate('jwt', { session: false }));

router.get('/me',checkPermissions('read','all'),AuthController.getCurrentUser);
router.patch('/me', validateSchema(validator.profileValidator), AuthController.updateCurrentUser);
router.patch('/me/profile', validateSchema(validator.profileValidator), AuthController.updateCurrentUser);
router.patch('/me/password', (req, res, next) => {
    // Accept the snake_case names used by the existing authentication payloads.
    req.body.currentPassword = req.body.currentPassword || req.body.current_password;
    req.body.newPassword = req.body.newPassword || req.body.new_password;
    req.body.confirmPassword = req.body.confirmPassword || req.body.confirm_password;
    delete req.body.current_password;
    delete req.body.new_password;
    delete req.body.confirm_password;
    next();
}, validateSchema(validator.passwordChangeValidator), AuthController.updateCurrentPassword);
router.post('/me/avatar', avatarUpload.single('avatar'), AuthController.uploadCurrentAvatar);
router.delete('/me/avatar', AuthController.deleteCurrentAvatar);

router.post('/api-keys',checkPermissions('read','all'),AuthController.createApiKey);

export default router;