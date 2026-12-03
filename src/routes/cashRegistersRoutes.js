import Router from 'express';
import passport from 'passport';
import CashRegistersController from '../controllers/cashRegistersController.js';
import checkPermissions from '../middlewares/checkPermissions.js';
import validateMongoId from '../middlewares/validateMongoId.js';
import validateSchema from '../middlewares/validate-schema.js';
import { cashRegisterOpenSchema, cashMovementSchema, cashRegisterCloseSchema } from '../validators/cashRegisterValidator.js';

const router = Router();
router.use(passport.authenticate('jwt', { session: false }));
router.get('/current', checkPermissions('read', 'all'), CashRegistersController.current);
router.post('/open', checkPermissions('read', 'all'), validateSchema(cashRegisterOpenSchema), CashRegistersController.open);
router.post('/:id/movements', checkPermissions('read', 'all'), validateMongoId, validateSchema(cashMovementSchema), CashRegistersController.addMovement);
router.post('/:id/close', checkPermissions('read', 'all'), validateMongoId, validateSchema(cashRegisterCloseSchema), CashRegistersController.close);
export default router;
