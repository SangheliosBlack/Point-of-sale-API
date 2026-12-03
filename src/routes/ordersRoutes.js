import Router from 'express';
import passport from 'passport';
import OrdersController from '../controllers/ordersController.js';
import checkPermissions from '../middlewares/checkPermissions.js';
import validateMongoId from '../middlewares/validateMongoId.js';
import validateSchema from '../middlewares/validate-schema.js';
import {
  orderCreateSchema,
  orderPaymentSchema,
  orderStatusSchema,
} from '../validators/orderValidator.js';

const router = Router();
router.use(passport.authenticate('jwt', { session: false }));
router.get('/', checkPermissions('read', 'all'), OrdersController.getAll);
router.post('/', checkPermissions('read', 'all'), validateSchema(orderCreateSchema), OrdersController.create);
router.get('/:id', checkPermissions('read', 'all'), validateMongoId, OrdersController.getById);
router.patch('/:id/status', checkPermissions('read', 'all'), validateMongoId, validateSchema(orderStatusSchema), OrdersController.updateStatus);
router.post('/:id/payments', checkPermissions('read', 'all'), validateMongoId, validateSchema(orderPaymentSchema), OrdersController.pay);
router.post('/:id/point-payment', checkPermissions('read', 'all'), validateMongoId, OrdersController.startPointPayment);
router.get('/:id/point-payment', checkPermissions('read', 'all'), validateMongoId, OrdersController.getPointPaymentStatus);
router.delete('/:id/point-payment', checkPermissions('read', 'all'), validateMongoId, OrdersController.cancelPointPayment);
router.post('/:id/point-payment/simulate', checkPermissions('read', 'all'), validateMongoId, OrdersController.simulatePointPayment);

export default router;
