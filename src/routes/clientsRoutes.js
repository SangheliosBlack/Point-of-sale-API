import Router from 'express';
import passport from 'passport';

import ClientController from '../controllers/clientsController.js';
import checkPermissions from '../middlewares/checkPermissions.js';
import validateMongoId from '../middlewares/validateMongoId.js';
import validateSchema from '../middlewares/validate-schema.js';
import validator from '../validators/client/index.js';

const router = Router();

router.use(passport.authenticate('jwt', { session: false }));

router.get('/', checkPermissions('read', 'all'), ClientController.getAllClients);
router.post(
  '/',
  checkPermissions('read', 'all'),
  validateSchema(validator.clientCreateSchema),
  ClientController.createClient,
);
router.get(
  '/:id',
  checkPermissions('read', 'all'),
  validateMongoId,
  ClientController.getClientById,
);
router.get(
  '/:id/orders',
  checkPermissions('read', 'all'),
  validateMongoId,
  ClientController.getClientOrders,
);
router.patch(
  '/:id',
  checkPermissions('read', 'all'),
  validateMongoId,
  validateSchema(validator.clientUpdateSchema),
  ClientController.updateClient,
);
router.delete(
  '/:id',
  checkPermissions('read', 'all'),
  validateMongoId,
  ClientController.deleteClient,
);

export default router;
