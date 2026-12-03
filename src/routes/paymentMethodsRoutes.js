import Router from 'express';
import passport from 'passport';
import PaymentMethodsController from '../controllers/paymentMethodsController.js';
import checkPermissions from '../middlewares/checkPermissions.js';
import validateMongoId from '../middlewares/validateMongoId.js';
import validateSchema from '../middlewares/validate-schema.js';
import { paymentMethodCreateSchema, paymentMethodUpdateSchema } from '../validators/paymentMethodValidator.js';

const router = Router();
router.use(passport.authenticate('jwt', { session: false }));
router.get('/', checkPermissions('read', 'all'), PaymentMethodsController.getAll);
router.post('/', checkPermissions('read', 'all'), validateSchema(paymentMethodCreateSchema), PaymentMethodsController.create);
router.patch('/:id', checkPermissions('read', 'all'), validateMongoId, validateSchema(paymentMethodUpdateSchema), PaymentMethodsController.update);
router.delete('/:id', checkPermissions('read', 'all'), validateMongoId, PaymentMethodsController.remove);
export default router;
